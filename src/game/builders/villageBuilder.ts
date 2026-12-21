import * as THREE from 'three';
import {
  BUILDINGS,
  COLLECTIBLES,
  getVillageTreePositions,
  POND_CENTER,
  SANTA_LANDING_POS,
  TRAIN_WAYPOINTS,
  VILLAGE_RADIUS,
} from '../worldData';
import { BuildingDef, HeldItemType } from '../types';
import { TextureBundle } from '../textures';
import { getTrainArcLength, getTrainSplinePosition } from '../physics';
import { createCharacterRig, createElfNPC, createHeldItemMesh } from './avatarBuilder';
import {
  dressCafeInterior,
  dressCentralStationPlatform,
  dressHearthInterior,
  dressPostOfficeInterior,
  dressWorkshopInterior,
  makeGarlandSwag,
} from './interiorDressing';
import { buildNewDestinations } from './newDestinations';
import { buildCinemaAuditorium, CinemaAuditoriumHandles } from './cinemaAuditorium';
import { GiftSize, SnowmanState } from '../types';

export interface VillageSceneHandles {
  root: THREE.Group;
  trainGroup: THREE.Group;
  carriageGroups: THREE.Group[];
  carriageRideAnchor: THREE.Object3D;
  carriageAnchors: THREE.Object3D[];
  sleighGroup: THREE.Group;
  treeLights: THREE.Mesh[];
  fireFlames: THREE.Mesh[];
  fireplaceLight: THREE.PointLight | null;
  bellPivot: THREE.Group;
  presentStack: THREE.Mesh[];
  cafeBarista: { root: THREE.Group; animate: (t: number, speed: number, s: boolean, g: boolean, sk?: boolean, wave?: boolean) => void } | null;
  cafeServedCup: THREE.Group;
  cafeSteamSprite: THREE.Sprite;
  workshopElves: THREE.Group[];
  setTrainDoors: (openAmt: number) => void;
  setDoorOpen: (doorId: string, openAmt: number) => void;
  setCafeServedItem: (type: HeldItemType, color: string, accent: string) => void;
  setTreeLightsOn: (on: boolean) => void;
  setFireplaceLevel: (level: number, time: number) => void;
  updateSnowman: (state: SnowmanState) => void;
  addUnderTreeGift: (color: string, ribbonColor: string, size: GiftSize) => void;
  setGiftShopSequence: (stage: import('../types').GiftShopStage | null, opts: import('../types').GiftShopWrapOptions | null, stageP: number, time: number) => void;
  triggerPetReaction: (petId: 'barnaby' | 'mittens' | 'tilly' | 'snowdrop', nowTime: number) => void;
  setDayNightLevel: (nightAmt: number) => void;
  updateStationBoard: (rows: Array<{ name: string; etaText: string; isCurrent: boolean }>, statusLine: string) => void;
  updateSleighGait: (time: number, moving: boolean) => void;
  cinema: CinemaAuditoriumHandles;
  collectibleMeshes: Map<string, THREE.Group>;
  smokePuffs: THREE.Sprite[];
  chimneyPositions: THREE.Vector3[];
  updateAnimations: (time: number, trainT: number, treeLightsOn?: boolean, driveSleigh?: boolean, isPlayingRadio?: boolean) => void;
}

interface SharedMats {
  snowMat: THREE.MeshStandardMaterial;
  snowRoofMat: THREE.MeshStandardMaterial;
  stoneMat: THREE.MeshStandardMaterial;
  brickMat: THREE.MeshStandardMaterial;
  roofSlateMat: THREE.MeshStandardMaterial;
  darkWoodMat: THREE.MeshStandardMaterial;
  creamTrimMat: THREE.MeshStandardMaterial;
  brassMat: THREE.MeshStandardMaterial;
  ironMat: THREE.MeshStandardMaterial;
  windowMat: THREE.MeshStandardMaterial;
  windowArchedMat: THREE.MeshStandardMaterial;
  woodFloorMat: THREE.MeshStandardMaterial;
  wreathMat: THREE.MeshStandardMaterial;
  berryRedMat: THREE.MeshStandardMaterial;
}

function addGlowSprite(parent: THREE.Object3D, textures: TextureBundle, x: number, y: number, z: number, scale: number, opacity = 0.55, color = '#ffbe62') {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.softGlow,
      color,
      transparent: true,
      opacity,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  sp.position.set(x, y, z);
  sp.scale.set(scale, scale, 1);
  parent.add(sp);
  return sp;
}

/**
 * Builds a jagged scalloped evergreen cone geometry for realistic drooping boughs.
 */
function createScallopedPineTierGeo(radius: number, height: number, lobes = 10): THREE.BufferGeometry {
  const geo = new THREE.ConeGeometry(radius, height, lobes * 2, 3, false);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r > 0.02) {
      const ang = Math.atan2(z, x);
      const t = (y + height / 2) / height; // 0 bottom, 1 apex
      const scallop = 1 + (Math.sin(ang * lobes) * 0.16 + Math.cos(ang * lobes * 0.5) * 0.06) * (1 - t * 0.7);
      const droop = -Math.pow(1 - t, 1.3) * 0.28 * (0.6 + 0.4 * Math.sin(ang * lobes));
      pos.setXYZ(i, x * scallop, y + droop, z * scallop);
    }
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Builds a true steep gabled Victorian/Alpine pitched roof with sculpted snow cap,
 * overhanging dark fascia bargeboards, and optional roof dormers.
 */
function buildGableRoof(
  width: number,
  depth: number,
  roofHeight: number,
  roofAlongX: boolean,
  mats: SharedMats,
  roofColor: string,
  wallColor: string,
  addDormers = false
): THREE.Group {
  const rg = new THREE.Group();
  const span = roofAlongX ? depth : width;
  const length = roofAlongX ? width : depth;
  const ovSide = 0.52; // generous Alpine overhang
  const ovEnd = 0.48;
  const halfSpan = span / 2 + ovSide;
  const extLen = length + ovEnd * 2;

  const customRoofMat = new THREE.MeshStandardMaterial({
    color: new THREE.Color(roofColor).multiplyScalar(0.95),
    map: mats.roofSlateMat.map,
    roughness: 0.76,
    metalness: 0.06,
  });

  const gableWallMat = new THREE.MeshStandardMaterial({
    color: wallColor,
    roughness: 0.84,
  });

  // Main extruded triangular gable wall prism (matches building plaster/brick wall — NOT black slate!)
  const wallTri = new THREE.Shape();
  wallTri.moveTo(-span / 2, 0);
  wallTri.lineTo(span / 2, 0);
  wallTri.lineTo(0, roofHeight - 0.1);
  wallTri.closePath();
  const wallGableGeo = new THREE.ExtrudeGeometry(wallTri, {
    depth: length,
    bevelEnabled: false,
  });
  wallGableGeo.translate(0, 0, -length / 2);
  const wallGableMesh = new THREE.Mesh(wallGableGeo, gableWallMat);
  wallGableMesh.castShadow = true;
  wallGableMesh.receiveShadow = true;
  rg.add(wallGableMesh);

  // Dark slate roof planes overhanging cleanly on both slopes
  const slopeLen = Math.hypot(halfSpan, roofHeight);
  const slopeAng = Math.atan2(roofHeight, halfSpan);
  for (const s of [-1, 1]) {
    const plane = new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.18, 0.18, extLen), customRoofMat);
    plane.position.set(s * halfSpan * 0.5, roofHeight * 0.5 - 0.04, 0);
    plane.rotation.z = s > 0 ? -slopeAng : slopeAng;
    plane.receiveShadow = true;
    rg.add(plane);
  }

  // Charming glowing gable attic windows + timber cross-beam on BOTH triangular gable ends!
  for (const zEnd of [-length / 2 - 0.04, length / 2 + 0.04]) {
    const attWin = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.08), mats.windowMat);
    attWin.position.set(0, roofHeight * 0.36, zEnd);
    if (zEnd < 0) attWin.rotation.y = Math.PI;
    const beamH = new THREE.Mesh(new THREE.BoxGeometry(span * 0.72, 0.14, 0.1), mats.darkWoodMat);
    beamH.position.set(0, roofHeight * 0.12, zEnd + (zEnd > 0 ? 0.01 : -0.01));
    rg.add(attWin, beamH);
  }

  // Thick sculpted overhanging snow blanket draping both roof slopes
  const snowShape = new THREE.Shape();
  snowShape.moveTo(-halfSpan - 0.16, 0.02);
  snowShape.quadraticCurveTo(-halfSpan * 0.55, roofHeight * 0.56, 0, roofHeight + 0.28);
  snowShape.quadraticCurveTo(halfSpan * 0.55, roofHeight * 0.56, halfSpan + 0.16, 0.02);
  snowShape.lineTo(halfSpan + 0.12, -0.18);
  snowShape.lineTo(halfSpan * 0.94, 0.08);
  snowShape.lineTo(0, roofHeight - 0.08);
  snowShape.lineTo(-halfSpan * 0.94, 0.08);
  snowShape.lineTo(-halfSpan - 0.12, -0.18);
  snowShape.closePath();

  const snowGeo = new THREE.ExtrudeGeometry(snowShape, {
    depth: extLen + 0.24,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.1,
    bevelSegments: 2,
  });
  snowGeo.translate(0, 0, -(extLen + 0.24) / 2);
  const snowMesh = new THREE.Mesh(snowGeo, mats.snowRoofMat);
  snowMesh.receiveShadow = true;
  rg.add(snowMesh);

  // Timber ridge beam + dark carved bargeboards at both gable ends
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.26, extLen + 0.2), mats.darkWoodMat);
  ridge.position.y = roofHeight + 0.08;
  rg.add(ridge);

  for (const zEnd of [-extLen / 2 - 0.02, extLen / 2 + 0.02]) {
    for (const s of [-1, 1]) {
      const barge = new THREE.Mesh(new THREE.BoxGeometry(slopeLen + 0.22, 0.26, 0.16), mats.darkWoodMat);
      barge.position.set(s * halfSpan * 0.5, roofHeight * 0.5, zEnd);
      barge.rotation.z = s > 0 ? -slopeAng : slopeAng;
      rg.add(barge);
    }
  }

  // Charming glowing roof dormers peeking out through the snow!
  if (addDormers && length >= 4.4) {
    const offsets = length >= 6.8 ? [-length * 0.24, length * 0.24] : [0];
    for (const dz of offsets) {
      for (const s of [-1, 1]) {
        const dorm = new THREE.Group();
        dorm.position.set(s * halfSpan * 0.44, roofHeight * 0.34, dz);
        dorm.rotation.y = s > 0 ? Math.PI / 2 : -Math.PI / 2;
        const dBox = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.05, 1.25), mats.creamTrimMat);
        const dWin = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.72), mats.windowMat);
        dWin.position.set(0, -0.02, 0.64);
        const dCap = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.78, 4), mats.snowRoofMat);
        dCap.position.set(0, 0.82, 0.02);
        dCap.rotation.y = Math.PI / 4;
        dorm.add(dBox, dWin, dCap);
        rg.add(dorm);
      }
    }
  }

  if (roofAlongX) rg.rotation.y = Math.PI / 2;
  return rg;
}

/**
 * Adds a dressed evergreen wreath with a tiny crimson bow.
 */
function createWreath(mats: SharedMats, radius = 0.38): THREE.Group {
  const wg = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.24, 6, 14), mats.wreathMat);
  const bow = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.72, radius * 0.34, radius * 0.26), mats.berryRedMat);
  bow.position.set(0, -radius * 0.85, radius * 0.2);
  wg.add(ring, bow);
  return wg;
}

/**
 * Builds the continuous jagged Alpine mountain massif along the rear arc (-Z)
 * with slope-based granite vs moonlit snow vertex coloring.
 */
function buildAlpineMountains(): THREE.Group {
  const mg = new THREE.Group();
  const segX = 76;
  const segY = 20;
  const arcLen = 104;
  const heightMax = 34;

  const geo = new THREE.BufferGeometry();
  const verts: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  // Primary silhouette peak heights matching reference composition (high twin crests center-left & behind clock tower)
  const peakCenters = [
    { u: 0.08, h: 17, w: 0.09 },
    { u: 0.22, h: 25, w: 0.1 },
    { u: 0.35, h: 31, w: 0.085 },
    { u: 0.44, h: 24, w: 0.07 },
    { u: 0.56, h: 28, w: 0.095 },
    { u: 0.69, h: 26, w: 0.09 },
    { u: 0.82, h: 21, w: 0.085 },
    { u: 0.93, h: 15, w: 0.08 },
  ];

  const ridgeHeightAt = (u: number) => {
    let h = 4.5;
    for (const p of peakCenters) {
      const d = Math.abs(u - p.u) / p.w;
      const contrib = p.h * Math.max(0, 1 - d * d * 0.82);
      h = Math.max(h, contrib);
    }
    // Sharp craggy harmonic detail
    h += Math.sin(u * 48) * 1.45 + Math.cos(u * 93) * 0.82 + Math.sin(u * 23) * 1.1;
    // Fade neatly down at ends so mountains tuck inside the curved snow globe dome!
    const edgeFade = Math.sin(Math.min(1, Math.max(0, u)) * Math.PI);
    return Math.max(0, h * Math.pow(edgeFade, 0.55));
  };

  for (let iy = 0; iy <= segY; iy++) {
    const v = iy / segY; // 0 base -> 1 ridge crest
    for (let ix = 0; ix <= segX; ix++) {
      const u = ix / segX;
      const angle = Math.PI * 0.88 + u * Math.PI * 1.24; // sweeps west-rear -> north -> east-rear
      const crestH = ridgeHeightAt(u);
      const y = v * crestH - 1.2;

      // Craggy radial depth pushing mountain flanks forward toward village edge
      const radialBase = 34.4 - (1 - v) * 6.8;
      const ridgeNoise =
        (Math.sin(u * 62 + v * 9) * 1.35 + Math.cos(u * 104 - v * 14) * 0.72) * Math.sin(v * Math.PI);
      const r = radialBase + ridgeNoise;

      const x = Math.cos(angle) * r;
      const z = Math.sin(angle) * r;
      verts.push(x, y, z);

      // Dramatic reference vertex coloring: DEEP indigo-purple granite rock vs crisp moonlit snow ridge caps
      const ridgeCrest = Math.sin(u * 46 + v * 12) * 0.16 + Math.cos(u * 88 - v * 6) * 0.12;
      const isSnow = v > 0.62 && (ridgeCrest > -0.02 || v > 0.8);
      const c = new THREE.Color();
      if (isSnow) {
        const bright = 0.62 + v * 0.26 + ridgeCrest * 0.18;
        c.setRGB(bright * 0.72, bright * 0.8, bright * 1.0);
      } else {
        const rock = 0.13 + v * 0.16 + Math.max(0, ridgeCrest) * 0.14;
        c.setRGB(rock * 0.85, rock * 0.9, rock * 1.38);
      }
      colors.push(c.r, c.g, c.b);
    }
  }

  for (let iy = 0; iy < segY; iy++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iy * (segX + 1) + ix;
      const b = a + 1;
      const d = (iy + 1) * (segX + 1) + ix;
      const e = d + 1;
      indices.push(a, d, b, b, d, e);
    }
  }

  geo.setAttribute('position', new THREE.Float32BufferAttribute(verts, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const massifMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.94,
    metalness: 0.02,
    flatShading: true,
    side: THREE.DoubleSide,
  });
  const massif = new THREE.Mesh(geo, massifMat);
  mg.add(massif);

  void arcLen;
  void heightMax;

  return mg;
}

/**
 * Builds the continuous Roman-arched stone masonry viaduct sweeping behind the Clock Tower!
 */
function buildArchedViaduct(trackCurve: THREE.CatmullRomCurve3, mats: SharedMats): THREE.Group {
  const vg = new THREE.Group();
  const spanCount = 24;
  const stoneMasonry = new THREE.MeshStandardMaterial({
    color: '#c8beb2',
    map: mats.stoneMat.map,
    bumpMap: mats.stoneMat.bumpMap,
    bumpScale: 0.14,
    roughness: 0.86,
  });

  for (let i = 0; i < spanCount; i++) {
    const t0 = i / spanCount;
    const t1 = (i + 1) / spanCount;
    const p0 = trackCurve.getPointAt(t0);
    const p1 = trackCurve.getPointAt(t1);
    const mid = p0.clone().add(p1).multiplyScalar(0.5);
    const segLen = p0.distanceTo(p1) + 0.18;
    const yaw = Math.atan2(p1.x - p0.x, p1.z - p0.z);

    const segG = new THREE.Group();
    segG.position.set(mid.x, mid.y, mid.z);
    segG.rotation.y = yaw;

    // Roadbed slab + snow-dusted stone cornice
    const deck = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.52, segLen), stoneMasonry);
    deck.position.y = -0.32;
    deck.receiveShadow = true;
    segG.add(deck);

    // Side parapet low walls along bridge deck
    for (const sx of [-1.25, 1.25]) {
      const parapet = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.48, segLen), stoneMasonry);
      parapet.position.set(sx, 0.16, 0);
      const railSnow = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.1, segLen), mats.snowRoofMat);
      railSnow.position.set(sx, 0.44, 0);
      segG.add(parapet, railSnow);
    }

    // Wooden railway ties/sleepers
    const tieCount = 4;
    for (let k = 0; k < tieCount; k++) {
      const tie = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 0.24), mats.darkWoodMat);
      tie.position.set(0, -0.02, -segLen / 2 + ((k + 0.5) / tieCount) * segLen);
      segG.add(tie);
    }

    // True semicircular Roman stone arch wall underneath wherever viaduct is elevated!
    if (mid.y > 1.75) {
      const wallH = mid.y + 0.2;
      const archR = Math.min(segLen * 0.34, wallH * 0.52);
      const shape = new THREE.Shape();
      shape.moveTo(-segLen / 2, -wallH);
      shape.lineTo(-segLen / 2, 0);
      shape.lineTo(segLen / 2, 0);
      shape.lineTo(segLen / 2, -wallH);
      shape.lineTo(archR, -wallH);
      shape.lineTo(archR, -archR - 0.8);
      shape.absarc(0, -archR - 0.8, archR, 0, Math.PI, false);
      shape.lineTo(-archR, -wallH);
      shape.closePath();

      const archGeo = new THREE.ExtrudeGeometry(shape, { depth: 2.1, bevelEnabled: false });
      archGeo.translate(0, 0, -1.05);
      // Extrude builds along X-Y, rotate so span aligns cleanly along local Z!
      const archMesh = new THREE.Mesh(archGeo, stoneMasonry);
      archMesh.rotation.y = Math.PI / 2;
      archMesh.position.y = -0.5;
      archMesh.castShadow = true;
      archMesh.receiveShadow = true;
      segG.add(archMesh);
    }

    vg.add(segG);
  }

  // Twin gleaming steel rails following the smooth track spline
  const railMat = new THREE.MeshStandardMaterial({ color: '#707b8e', metalness: 0.82, roughness: 0.28 });
  for (const offset of [-0.52, 0.52]) {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i < 64; i++) {
      const u = i / 64;
      const p = trackCurve.getPointAt(u);
      const tan = trackCurve.getTangentAt(u);
      const side = new THREE.Vector3(-tan.z, 0, tan.x).normalize();
      pts.push(p.clone().addScaledVector(side, offset).add(new THREE.Vector3(0, 0.04, 0)));
    }
    const rCurve = new THREE.CatmullRomCurve3(pts, true);
    vg.add(new THREE.Mesh(new THREE.TubeGeometry(rCurve, 128, 0.06, 5, true), railMat));
  }

  return vg;
}

export function buildVillageScene(textures: TextureBundle): VillageSceneHandles {
  const root = new THREE.Group();
  const treeLights: THREE.Mesh[] = [];
  const fireFlames: THREE.Mesh[] = [];
  const collectibleMeshes = new Map<string, THREE.Group>();
  const chimneyPositions: THREE.Vector3[] = [];
  const smokePuffs: THREE.Sprite[] = [];
  const workshopElves: THREE.Group[] = [];
  const trainDoors: Array<{ left: THREE.Mesh; right: THREE.Mesh }> = [];
  const doorPivots = new Map<string, { left: THREE.Group; right: THREE.Group; baseYaw: number }>();
  const livingRefs: {
    fireplaceLight: THREE.PointLight | null;
    cafeBarista: VillageSceneHandles['cafeBarista'];
    cafeServedCup: THREE.Group;
    cafeSteamSprite: THREE.Sprite;
    doorPivots: Map<string, { left: THREE.Group; right: THREE.Group; baseYaw: number }>;
  } = {
    fireplaceLight: null,
    cafeBarista: null,
    cafeServedCup: new THREE.Group(),
    cafeSteamSprite: new THREE.Sprite(
      new THREE.SpriteMaterial({ map: textures.snowflakeSprite, color: '#ffffff', transparent: true, opacity: 0.45, depthWrite: false })
    ),
    doorPivots,
  };
  livingRefs.cafeServedCup.add(createHeldItemMesh('hot_chocolate', '#efe6d5', textures, '#8d2232'));
  livingRefs.cafeServedCup.visible = false;
  livingRefs.cafeSteamSprite.visible = false;
  const presentStack: THREE.Mesh[] = [];
  const bellPivot = new THREE.Group();
  let treeLightsEnabled = true;

  // Shared PBR material palette matching EVERMORE_Visual_Reference.webp
  const mats: SharedMats = {
    snowMat: new THREE.MeshStandardMaterial({
      color: '#a8bbd4',
      bumpMap: textures.snowBump,
      bumpScale: 0.12,
      roughness: 0.86,
      metalness: 0.04,
    }),
    snowRoofMat: new THREE.MeshStandardMaterial({
      color: '#c8d8ec',
      bumpMap: textures.snowBump,
      bumpScale: 0.08,
      roughness: 0.82,
    }),
    stoneMat: new THREE.MeshStandardMaterial({
      color: '#bfb4a8',
      map: textures.stoneWall,
      bumpMap: textures.stoneBump,
      bumpScale: 0.14,
      roughness: 0.86,
    }),
    brickMat: new THREE.MeshStandardMaterial({
      color: '#d8b4a8',
      map: textures.brickWall,
      roughness: 0.84,
    }),
    roofSlateMat: new THREE.MeshStandardMaterial({
      color: '#d0d8e8',
      map: textures.roofSlate,
      roughness: 0.72,
    }),
    darkWoodMat: new THREE.MeshStandardMaterial({ color: '#382018', roughness: 0.72 }),
    creamTrimMat: new THREE.MeshStandardMaterial({ color: '#d8c8ae', roughness: 0.76 }),
    brassMat: new THREE.MeshStandardMaterial({ color: '#d4a459', metalness: 0.86, roughness: 0.24 }),
    ironMat: new THREE.MeshStandardMaterial({ color: '#1b1f26', metalness: 0.78, roughness: 0.36 }),
    windowMat: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: textures.windowLit,
      emissive: new THREE.Color('#f7b14a'),
      emissiveMap: textures.windowLit,
      emissiveIntensity: 1.45,
      roughness: 0.22,
    }),
    windowArchedMat: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: textures.windowArched,
      emissive: new THREE.Color('#f9b854'),
      emissiveMap: textures.windowArched,
      emissiveIntensity: 1.48,
      roughness: 0.24,
    }),
    woodFloorMat: new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: textures.woodFloor,
      roughness: 0.62,
    }),
    wreathMat: new THREE.MeshStandardMaterial({ color: '#163f31', roughness: 0.88 }),
    berryRedMat: new THREE.MeshStandardMaterial({ color: '#8f1b2b', roughness: 0.45 }),
  };

  // 1. Main circular snow ground inside the globe + soft undulating snowy rim bank
  const ground = new THREE.Mesh(
    new THREE.CylinderGeometry(VILLAGE_RADIUS + 0.3, VILLAGE_RADIUS + 0.7, 1.2, 72),
    mats.snowMat
  );
  ground.position.y = -0.6;
  ground.receiveShadow = true;
  root.add(ground);

  const rimBank = new THREE.Mesh(
    new THREE.TorusGeometry(VILLAGE_RADIUS - 1.1, 2.3, 10, 64),
    mats.snowMat
  );
  rimBank.rotation.x = Math.PI / 2;
  rimBank.scale.set(1, 1, 0.56);
  rimBank.position.y = -0.15;
  root.add(rimBank);

  // 2. Grand Christmas Square cobblestone plaza (darker wet twilight cobble w/ bump relief!)
  const plazaMat = new THREE.MeshStandardMaterial({
    color: '#c8bfb8',
    map: textures.cobble,
    bumpMap: textures.cobbleBump,
    bumpScale: 0.16,
    roughness: 0.62,
    metalness: 0.08,
  });
  const mainPlaza = new THREE.Mesh(new THREE.CylinderGeometry(11.0, 11.4, 0.08, 56), plazaMat);
  mainPlaza.position.y = 0.025;
  mainPlaza.receiveShadow = true;
  root.add(mainPlaza);

  // Golden brass/stone concentric decorative ring around Grand Tree base (like reference!)
  const treeRing = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.16, 8, 48), mats.stoneMat);
  treeRing.rotation.x = Math.PI / 2;
  treeRing.position.y = 0.08;
  root.add(treeRing);

  // Curving cobblestone lanes radiating to Café, Hearth, Post Office, Workshop, Station, Pond
  const laneSpecs = [
    { x: -7.5, z: 3.0, w: 6.8, d: 3.0, ry: 0 },
    { x: -6.8, z: 11.2, w: 3.0, d: 7.8, ry: -0.45 },
    { x: -8.5, z: -6.0, w: 3.0, d: 9.2, ry: 0.72 },
    { x: 0.8, z: -10.2, w: 3.4, d: 8.6, ry: -0.1 },
    { x: 11.5, z: -6.2, w: 12.2, d: 3.0, ry: 0.32 },
    { x: 4.5, z: 10.0, w: 2.8, d: 6.0, ry: -0.62 },
  ];
  for (const l of laneSpecs) {
    const lane = new THREE.Mesh(new THREE.BoxGeometry(l.w, 0.07, l.d), plazaMat);
    lane.position.set(l.x, 0.02, l.z);
    lane.rotation.y = l.ry;
    lane.receiveShadow = true;
    root.add(lane);
  }

  // 3. Frostbell Pond (rich twilight blue frosted ice + two charming wooden piers!)
  const pondGroup = new THREE.Group();
  pondGroup.position.set(POND_CENTER.x, 0.04, POND_CENTER.z);
  const iceMat = new THREE.MeshPhysicalMaterial({
    color: '#c4dbf2',
    map: textures.pondIce,
    roughness: 0.14,
    metalness: 0.1,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
    emissive: new THREE.Color('#1d385c'),
    emissiveIntensity: 0.38,
  });
  const iceMesh = new THREE.Mesh(new THREE.CylinderGeometry(1, 1, 0.07, 48), iceMat);
  iceMesh.scale.set(POND_CENTER.rx, 1, POND_CENTER.rz);
  iceMesh.receiveShadow = true;
  pondGroup.add(iceMesh);

  // Sculpted snowy shoreline bank edging
  const pondRim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.095, 10, 48), mats.snowMat);
  pondRim.rotation.x = Math.PI / 2;
  pondRim.scale.set(POND_CENTER.rx * 1.02, POND_CENTER.rz * 1.02, 0.58);
  pondRim.position.y = 0.09;
  pondGroup.add(pondRim);

  // Main wooden pier jutting out from west shore with railings & glowing lantern posts!
  const buildPier = (px: number, pz: number, len: number, wid: number, yaw: number) => {
    const pg = new THREE.Group();
    pg.position.set(px, 0.24, pz);
    pg.rotation.y = yaw;
    const deck = new THREE.Mesh(new THREE.BoxGeometry(len, 0.18, wid), mats.darkWoodMat);
    pg.add(deck);
    // Plank slats
    const slats = Math.floor(len / 0.42);
    for (let s = 0; s < slats; s++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, wid + 0.04), new THREE.MeshStandardMaterial({ color: s % 2 === 0 ? '#4e3123' : '#40261b', roughness: 0.85 }));
      plank.position.set(-len / 2 + 0.22 + s * 0.42, 0.11, 0);
      pg.add(plank);
    }
    for (const lx of [-len / 2 + 0.25, 0, len / 2 - 0.25]) {
      for (const lz of [-wid / 2 + 0.12, wid / 2 - 0.12]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.95, 8), mats.darkWoodMat);
        post.position.set(lx, 0.22, lz);
        pg.add(post);
      }
    }
    // Side handrails
    for (const lz of [-wid / 2 + 0.12, wid / 2 - 0.12]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(len - 0.4, 0.08, 0.08), mats.darkWoodMat);
      rail.position.set(0, 0.62, lz);
      pg.add(rail);
    }
    // Warm miniature lantern atop outer post
    const lGlow = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.26, 0.22),
      new THREE.MeshStandardMaterial({ color: '#ffefc4', emissive: '#ffaa3d', emissiveIntensity: 2.2 })
    );
    lGlow.position.set(len / 2 - 0.25, 0.88, -wid / 2 + 0.12);
    pg.add(lGlow);
    addGlowSprite(pg, textures, len / 2 - 0.25, 0.88, -wid / 2 + 0.12, 2.2, 0.6);
    return pg;
  };
  pondGroup.add(buildPier(-POND_CENTER.rx + 0.75, -0.3, 3.6, 1.9, 0.12));
  pondGroup.add(buildPier(POND_CENTER.rx - 0.95, 0.8, 3.2, 1.35, Math.PI - 0.18));
  root.add(pondGroup);

  // 4. Ornate Victorian Octagonal Fountain Gazebo (matching center-right hero landmark!)
  const gazebo = new THREE.Group();
  gazebo.position.set(11.2, 0, 2.2);
  const gazPlinth1 = new THREE.Mesh(new THREE.CylinderGeometry(3.35, 3.6, 0.28, 8), mats.stoneMat);
  gazPlinth1.position.y = 0.14;
  const gazPlinth2 = new THREE.Mesh(new THREE.CylinderGeometry(3.05, 3.2, 0.26, 8), mats.stoneMat);
  gazPlinth2.position.y = 0.36;
  gazebo.add(gazPlinth1, gazPlinth2);

  // Center icy fountain basin
  const basin = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.3, 0.68, 12), mats.stoneMat);
  basin.position.y = 0.65;
  const basinIce = new THREE.Mesh(new THREE.CylinderGeometry(0.96, 0.96, 0.14, 12), iceMat);
  basinIce.position.y = 0.96;
  const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.28, 1.2, 10), mats.brassMat);
  spout.position.y = 1.3;
  gazebo.add(basin, basinIce, spout);

  // Slender cream fluted columns + arched filigree brackets + low balustrade rails
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const nextA = ((i + 1) / 8) * Math.PI * 2;
    const cx = Math.cos(a) * 2.65;
    const cz = Math.sin(a) * 2.65;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 3.15, 8), mats.creamTrimMat);
    col.position.set(cx, 1.98, cz);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.16, 0.32), mats.creamTrimMat);
    cap.position.set(cx, 3.55, cz);
    gazebo.add(col, cap);

    // Decorative top eaves arch between adjacent columns
    const mx = (cx + Math.cos(nextA) * 2.65) / 2;
    const mz = (cz + Math.sin(nextA) * 2.65) / 2;
    const archBar = new THREE.Mesh(new THREE.TorusGeometry(0.98, 0.08, 6, 12, Math.PI), mats.creamTrimMat);
    archBar.position.set(mx, 2.75, mz);
    archBar.rotation.y = Math.atan2(Math.cos(nextA) - Math.cos(a), Math.sin(nextA) - Math.sin(a)) + Math.PI / 2;
    gazebo.add(archBar);
  }
  const gazEaves = new THREE.Mesh(new THREE.CylinderGeometry(3.1, 3.1, 0.24, 8), mats.creamTrimMat);
  gazEaves.position.y = 3.65;
  // Bell-shaped ogee slate dome roof via LatheGeometry!
  const ogeePts = [
    new THREE.Vector2(3.45, 3.72),
    new THREE.Vector2(2.75, 4.35),
    new THREE.Vector2(1.9, 4.9),
    new THREE.Vector2(0.85, 5.45),
    new THREE.Vector2(0.15, 6.05),
    new THREE.Vector2(0, 6.1),
  ];
  const gazRoof = new THREE.Mesh(new THREE.LatheGeometry(ogeePts, 8), mats.roofSlateMat);
  const gazSnowPts = ogeePts.map((p) => new THREE.Vector2(Math.max(0, p.x * 0.94), p.y + 0.14));
  const gazSnow = new THREE.Mesh(new THREE.LatheGeometry(gazSnowPts, 8), mats.snowRoofMat);
  const gazFinial = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), mats.brassMat);
  gazFinial.position.y = 6.38;
  // Glowing warm golden gazebo interior chandelier + dramatic soft halo!
  const gazLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.26, 10, 10),
    new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffaa38', emissiveIntensity: 2.6 })
  );
  gazLamp.position.y = 3.05;
  gazebo.add(gazEaves, gazRoof, gazSnow, gazFinial, gazLamp);
  addGlowSprite(gazebo, textures, 0, 2.55, 0, 7.6, 0.72, '#ffbc5a');
  root.add(gazebo);

  // 5. Lush Hero Grand Christmas Tree (multi-lobed drooping boughs + catenary garlands + warm glow halos!)
  const treeGroup = new THREE.Group();
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.85, 2.4, 12), new THREE.MeshStandardMaterial({ color: '#3b2116', roughness: 0.92 }));
  trunk.position.y = 1.2;
  treeGroup.add(trunk);

  const boughPalette = ['#113025', '#153a2d', '#0f2920', '#184031', '#133529', '#1b4736', '#14372a', '#1d4c3b'];
  const treeTiers = [
    { y: 2.15, r: 3.75, h: 2.65, lobes: 14 },
    { y: 3.55, r: 3.3, h: 2.45, lobes: 13 },
    { y: 4.9, r: 2.85, h: 2.35, lobes: 12 },
    { y: 6.2, r: 2.4, h: 2.2, lobes: 11 },
    { y: 7.45, r: 1.92, h: 2.0, lobes: 10 },
    { y: 8.6, r: 1.48, h: 1.85, lobes: 9 },
    { y: 9.65, r: 1.04, h: 1.65, lobes: 8 },
    { y: 10.6, r: 0.65, h: 1.4, lobes: 7 },
  ];

  const garlandMat = new THREE.MeshStandardMaterial({
    color: '#ffd573',
    emissive: new THREE.Color('#d88f28'),
    emissiveIntensity: 0.95,
    metalness: 0.65,
    roughness: 0.25,
  });

  treeTiers.forEach((tier, idx) => {
    const geo = createScallopedPineTierGeo(tier.r, tier.h, tier.lobes);
    const tierMesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: boughPalette[idx], roughness: 0.88 }));
    tierMesh.position.y = tier.y;
    tierMesh.rotation.y = idx * 0.52;
    tierMesh.castShadow = true;
    treeGroup.add(tierMesh);

    // Subtle frosted snow dusting resting lightly along upper tips of boughs
    if (idx % 2 === 0 || idx >= 5) {
      const dustGeo = createScallopedPineTierGeo(tier.r * 0.82, tier.h * 0.35, tier.lobes);
      const dust = new THREE.Mesh(dustGeo, mats.snowRoofMat);
      dust.position.y = tier.y + tier.h * 0.22;
      dust.rotation.y = idx * 0.52 + 0.04;
      treeGroup.add(dust);
    }

    // Draped catenary golden garland curving naturally around each evergreen tier!
    const gPts: THREE.Vector3[] = [];
    const gSegs = 28;
    const swags = Math.max(4, Math.round(tier.r * 1.9));
    for (let s = 0; s < gSegs; s++) {
      const a = (s / gSegs) * Math.PI * 2 + idx * 0.3;
      const dip = Math.abs(Math.sin(a * swags * 0.5)) * 0.36;
      const rr = tier.r * (0.86 + dip * 0.14);
      gPts.push(new THREE.Vector3(Math.cos(a) * rr, tier.y - tier.h * 0.18 - dip, Math.sin(a) * rr));
    }
    const gCurve = new THREE.CatmullRomCurve3(gPts, true);
    treeGroup.add(new THREE.Mesh(new THREE.TubeGeometry(gCurve, 44, 0.055, 5, true), garlandMat));

    // Warm sparkling fairy lights + ruby & antique gold glass ornaments
    const ornamentCount = Math.max(6, Math.round(tier.r * 6));
    for (let b = 0; b < ornamentCount; b++) {
      const ang = (b / ornamentCount) * Math.PI * 2 + idx * 0.72;
      const rad = tier.r * 0.86;
      const oy = tier.y - tier.h * 0.24 + (b % 3) * 0.24;
      const isWarmLight = b % 2 === 0;
      const mat = isWarmLight
        ? new THREE.MeshStandardMaterial({
            color: '#fff2bd',
            emissive: new THREE.Color('#ffbd52'),
            emissiveIntensity: 2.35,
            roughness: 0.18,
          })
        : new THREE.MeshStandardMaterial({
            color: b % 4 === 1 ? '#99182b' : '#dfaf54',
            metalness: 0.84,
            roughness: 0.16,
          });
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(isWarmLight ? 0.11 : 0.155, 8, 8), mat);
      bulb.position.set(Math.cos(ang) * rad, oy, Math.sin(ang) * rad);
      treeGroup.add(bulb);
      if (isWarmLight) {
        treeLights.push(bulb);
        if (b % 4 === 0 && idx % 2 === 0) {
          addGlowSprite(treeGroup, textures, bulb.position.x * 1.06, oy, bulb.position.z * 1.06, 1.45, 0.52, '#ffcf70');
        }
      }
    }
  });

  // Soft warm ambient halo wrapping the entire heart of the Grand Christmas Tree!
  addGlowSprite(treeGroup, textures, 0, 5.4, 0, 10.5, 0.36, '#ffb84d');

  // Radiant golden 8-point star topper with shimmering halo
  const starGroup = new THREE.Group();
  starGroup.position.y = 11.75;
  const starMat = new THREE.MeshStandardMaterial({
    color: '#fff8d6',
    emissive: new THREE.Color('#ffbf48'),
    emissiveIntensity: 2.8,
    roughness: 0.12,
    metalness: 0.65,
  });
  for (let i = 0; i < 4; i++) {
    const spike = new THREE.Mesh(new THREE.OctahedronGeometry(0.56, 0), starMat);
    spike.scale.set(0.28, 1.55, 0.28);
    spike.rotation.z = (i * Math.PI) / 4;
    starGroup.add(spike);
  }
  addGlowSprite(starGroup, textures, 0, 0, 0, 4.2, 0.85, '#ffe082');
  treeGroup.add(starGroup);

  // Stacked wrapped presents nested beneath the Grand Tree
  const giftSpecs = [
    { x: 1.55, z: 1.15, w: 0.85, h: 0.68, d: 0.8, c: '#7a1929' },
    { x: -1.45, z: 1.25, w: 0.96, h: 0.72, d: 0.78, c: '#173e33' },
    { x: 0.25, z: 1.95, w: 0.76, h: 0.56, d: 0.72, c: '#e5d4b6' },
    { x: -1.8, z: -0.68, w: 0.82, h: 0.84, d: 0.82, c: '#8b2f26' },
    { x: 1.72, z: -0.82, w: 0.76, h: 0.58, d: 0.94, c: '#21453c' },
    { x: -0.5, z: -1.78, w: 0.88, h: 0.66, d: 0.74, c: '#6d1b29' },
    { x: 0.95, z: 1.72, w: 0.52, h: 0.44, d: 0.52, c: '#b8853a' },
    { x: -0.85, z: 1.78, w: 0.6, h: 0.48, d: 0.58, c: '#7a1929' },
  ];
  for (const gs of giftSpecs) {
    const bx = new THREE.Mesh(new THREE.BoxGeometry(gs.w, gs.h, gs.d), new THREE.MeshStandardMaterial({ color: gs.c, roughness: 0.6 }));
    bx.position.set(gs.x, gs.h / 2 + 0.04, gs.z);
    bx.rotation.y = (gs.x * 1.1 + gs.z) * 0.4;
    bx.add(new THREE.Mesh(new THREE.BoxGeometry(gs.w + 0.03, gs.h + 0.03, 0.12), mats.brassMat));
    bx.add(new THREE.Mesh(new THREE.BoxGeometry(0.12, gs.h + 0.03, gs.d + 0.03), mats.brassMat));
    treeGroup.add(bx);
  }
  root.add(treeGroup);

  // 6. Build all hero landmarks & Victorian Alpine townhouses
  for (const b of BUILDINGS) {
    const g = buildBuildingMesh(b, textures, mats, fireFlames, chimneyPositions, livingRefs);
    root.add(g);
  }

  // Charming Elves inside Secret Post Office and Santa's Workshop
  const postElf = createElfNPC('#183b32');
  postElf.position.set(-16.1, 0, -9.8);
  postElf.rotation.y = -Math.PI / 2;
  root.add(postElf);

  const workshopElf1 = createElfNPC('#681d2a');
  workshopElf1.position.set(0.3, 0, -18.7);
  workshopElf1.rotation.y = Math.PI;
  const workshopElf2 = createElfNPC('#183b32');
  workshopElf2.position.set(3.2, 0, -18.5);
  workshopElf2.rotation.y = Math.PI;
  workshopElves.push(workshopElf1, workshopElf2);
  root.add(workshopElf1, workshopElf2);

  // Cleared sleigh landing area with subtle golden lantern markers & shrinking present stack!
  const landingPad = new THREE.Mesh(
    new THREE.RingGeometry(2.6, 3.0, 28),
    new THREE.MeshBasicMaterial({ color: '#d4ae66', transparent: true, opacity: 0.32, side: THREE.DoubleSide })
  );
  landingPad.rotation.x = -Math.PI / 2;
  landingPad.position.set(SANTA_LANDING_POS.x, 0.04, SANTA_LANDING_POS.z);
  root.add(landingPad);
  const stackColors = ['#7c202e', '#183b32', '#c99d5a', '#263850', '#8d3b32'];
  stackColors.forEach((col, i) => {
    const pb = new THREE.Mesh(
      new THREE.BoxGeometry(0.55, 0.46, 0.55),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.65 })
    );
    const colIdx = i % 3;
    const rowIdx = Math.floor(i / 3);
    pb.position.set(3.6 + colIdx * 0.62, 0.23 + rowIdx * 0.46, -13.0 + (colIdx % 2) * 0.15);
    pb.rotation.y = (i - 2) * 0.18;
    presentStack.push(pb);
    root.add(pb);
  });

  // Charming Victorian sculpted brass Square Bell beside the Fountain Gazebo
  const bellBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.24, 0.28, 10), mats.stoneMat);
  bellBase.position.set(11.2, 0.14, 4.2);
  const bellPost = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.11, 2.55, 10), mats.darkWoodMat);
  bellPost.position.set(11.2, 1.4, 4.2);
  const bellFinial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), mats.brassMat);
  bellFinial.position.set(11.2, 2.74, 4.2);
  const bellArm = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.13, 0.13), mats.darkWoodMat);
  bellArm.position.set(11.2, 2.5, 4.2);
  const bellBrace = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.62, 0.08), mats.ironMat);
  bellBrace.position.set(10.95, 2.26, 4.2);
  bellBrace.rotation.z = -0.78;
  bellPivot.position.set(11.2, 2.42, 4.2);
  const bellProfile = [
    new THREE.Vector2(0.0, 0.02),
    new THREE.Vector2(0.08, 0.0),
    new THREE.Vector2(0.13, -0.08),
    new THREE.Vector2(0.16, -0.22),
    new THREE.Vector2(0.22, -0.34),
    new THREE.Vector2(0.32, -0.43),
    new THREE.Vector2(0.3, -0.45),
    new THREE.Vector2(0.26, -0.42),
  ];
  const bellMesh = new THREE.Mesh(new THREE.LatheGeometry(bellProfile, 18), mats.brassMat);
  const bellYoke = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.08, 0.14), mats.ironMat);
  bellYoke.position.y = -0.01;
  const bellBand = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.018, 6, 18), mats.brassMat);
  bellBand.rotation.x = Math.PI / 2;
  bellBand.position.y = -0.33;
  const bellClapper = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8), mats.ironMat);
  bellClapper.position.y = -0.46;
  const pullRope = new THREE.Mesh(
    new THREE.CylinderGeometry(0.022, 0.022, 0.92, 6),
    new THREE.MeshStandardMaterial({ color: '#7c1f2e', roughness: 0.9 })
  );
  pullRope.position.set(0.14, -0.76, 0);
  const ropeTassel = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.14, 8), mats.brassMat);
  ropeTassel.position.set(0.14, -1.24, 0);
  bellPivot.add(bellMesh, bellYoke, bellBand, bellClapper, pullRope, ropeTassel);
  root.add(bellBase, bellPost, bellFinial, bellArm, bellBrace, bellPivot);

  // 7. Detailed Festive Market Stalls (scalloped striped awnings, hanging warm bulbs, wreaths & goods!)
  const stallPositions = [
    { x: -5.8, z: 7.4, ry: 0.36, green: false },
    { x: 5.8, z: 7.2, ry: -0.35, green: true },
    { x: 5.8, z: -5.6, ry: 0.55, green: false },
  ];
  for (const sp of stallPositions) {
    const stall = new THREE.Group();
    stall.position.set(sp.x, 0, sp.z);
    stall.rotation.y = sp.ry;
    const base = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.05, 1.55), mats.darkWoodMat);
    base.position.y = 0.52;
    const counter = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.12, 1.75), mats.creamTrimMat);
    counter.position.y = 1.08;
    stall.add(base, counter);

    for (const px of [-1.22, 1.22]) {
      for (const pz of [-0.66, 0.66]) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(0.13, 2.38, 0.13), mats.darkWoodMat);
        p.position.set(px, 1.19, pz);
        stall.add(p);
      }
    }

    const awTex = sp.green ? textures.awningGreen : textures.awningRed;
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(3.1, 0.14, 2.25),
      new THREE.MeshStandardMaterial({ color: '#ffffff', map: awTex, roughness: 0.8 })
    );
    awning.position.set(0, 2.36, 0.1);
    awning.rotation.x = 0.28;
    const snowCap = new THREE.Mesh(new THREE.BoxGeometry(2.95, 0.14, 1.9), mats.snowRoofMat);
    snowCap.position.set(0, 2.48, 0.05);
    snowCap.rotation.x = 0.28;
    stall.add(awning, snowCap);

    // Crafted festive market goods: mini pine wreath, pastry tray, cocoa mugs, ribboned parcels & glowing candles!
    const miniWreathStand = createWreath(mats, 0.18);
    miniWreathStand.position.set(-0.98, 1.38, 0.08);
    miniWreathStand.rotation.y = 0.25;
    stall.add(miniWreathStand);

    const tray = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.04, 14), mats.brassMat);
    tray.position.set(-0.46, 1.16, 0.12);
    stall.add(tray);
    for (let pi = 0; pi < 3; pi++) {
      const bun = new THREE.Mesh(
        new THREE.SphereGeometry(0.085, 8, 6),
        new THREE.MeshStandardMaterial({ color: pi === 1 ? '#e8c499' : '#b86b35', roughness: 0.72 })
      );
      bun.scale.set(1, 0.65, 1);
      const ang = (pi / 3) * Math.PI * 2;
      bun.position.set(-0.46 + Math.cos(ang) * 0.1, 1.22, 0.12 + Math.sin(ang) * 0.1);
      stall.add(bun);
    }

    // Two cozy ceramic cocoa mugs on the counter
    for (const [mx, mz, col] of [
      [0.06, 0.22, '#7c1f2e'],
      [0.24, 0.04, '#1b473a'],
    ] as Array<[number, number, string]>) {
      const mug = new THREE.Mesh(
        new THREE.CylinderGeometry(0.065, 0.055, 0.14, 10),
        new THREE.MeshStandardMaterial({ color: col, roughness: 0.38 })
      );
      mug.position.set(mx, 1.21, mz);
      const foam = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.025, 10),
        new THREE.MeshStandardMaterial({ color: '#f4ece0', roughness: 0.85 })
      );
      foam.position.set(mx, 1.28, mz);
      stall.add(mug, foam);
    }

    // Wrapped ribboned gift parcel pair
    const parcelA = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.22, 0.28),
      new THREE.MeshStandardMaterial({ color: sp.green ? '#7f2230' : '#1f4b3c', roughness: 0.68 })
    );
    parcelA.position.set(0.6, 1.25, 0.06);
    parcelA.rotation.y = 0.22;
    const ribA = new THREE.Mesh(new THREE.BoxGeometry(0.33, 0.23, 0.05), mats.brassMat);
    ribA.position.copy(parcelA.position);
    ribA.rotation.y = 0.22;
    const parcelB = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.16, 0.24),
      new THREE.MeshStandardMaterial({ color: '#efe0c2', roughness: 0.65 })
    );
    parcelB.position.set(0.58, 1.44, 0.05);
    parcelB.rotation.y = -0.18;
    stall.add(parcelA, ribA, parcelB);

    // Warm pillar candle pair at right corner
    for (const [cx, ch] of [
      [0.98, 0.2],
      [1.1, 0.14],
    ]) {
      const wax = new THREE.Mesh(
        new THREE.CylinderGeometry(0.045, 0.048, ch, 8),
        new THREE.MeshStandardMaterial({ color: '#f4e3c4', roughness: 0.6 })
      );
      wax.position.set(cx, 1.14 + ch / 2, 0.22);
      const fl = new THREE.Mesh(
        new THREE.ConeGeometry(0.02, 0.06, 6),
        new THREE.MeshStandardMaterial({ color: '#fff3ba', emissive: '#ff9d2e', emissiveIntensity: 3.0 })
      );
      fl.position.set(cx, 1.14 + ch + 0.03, 0.22);
      stall.add(wax, fl);
    }

    // String of warm bulbs under front awning edge + soft golden halo
    for (const bx of [-0.95, -0.32, 0.32, 0.95]) {
      const bulb = new THREE.Mesh(
        new THREE.SphereGeometry(0.08, 6, 6),
        new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffaa3d', emissiveIntensity: 2.3 })
      );
      bulb.position.set(bx, 2.02, 0.72);
      stall.add(bulb);
    }
    addGlowSprite(stall, textures, 0, 1.75, 0.65, 3.8, 0.52, '#ffbe62');

    const w = createWreath(mats, 0.28);
    w.position.set(0, 0.58, 0.8);
    stall.add(w);
    root.add(stall);
  }

  // 8. Wish Machine & Mystery Gift Machine (antique Victorian mahogany & brass)
  const makeMachine = (x: number, z: number, ry: number, bodyColor: string, globeTop: boolean) => {
    const m = new THREE.Group();
    m.position.set(x, 0, z);
    m.rotation.y = ry;
    const cab = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.78, 0.8), new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.4, metalness: 0.2 }));
    cab.position.y = 0.89;
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.68, 0.12), new THREE.MeshStandardMaterial({ color: '#ffe8ae', emissive: '#ef9c36', emissiveIntensity: 1.1, roughness: 0.16 }));
    glass.position.set(0, 1.18, -0.38);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.56, 0.62, 0.24, 16), mats.brassMat);
    crown.position.y = 1.9;
    const crank = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.032, 6, 12), mats.brassMat);
    crank.position.set(0.52, 1.0, -0.05);
    crank.rotation.y = Math.PI / 2;
    m.add(cab, glass, crown, crank);
    addGlowSprite(m, textures, 0, 1.2, -0.45, 1.9, 0.45, '#ffbe62');
    if (globeTop) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.38, 14, 10), new THREE.MeshStandardMaterial({ color: '#d8ecfa', transparent: true, opacity: 0.6, roughness: 0.06 }));
      cap.position.y = 2.22;
      m.add(cap);
    }
    return m;
  };
  root.add(makeMachine(-5.5, 9.6, -0.25, '#5a1622', true));
  root.add(makeMachine(5.5, 9.3, 0.25, '#183f35', false));

  // 9. Continuous Roman Arched Stone Viaduct + Detailed Burgundy Steam Train!
  const trackCurve = new THREE.CatmullRomCurve3(
    TRAIN_WAYPOINTS.map((p) => new THREE.Vector3(p.x, p.y, p.z)),
    true,
    'catmullrom',
    0.5
  );
  root.add(buildArchedViaduct(trackCurve, mats));

  // Central Station stone & timber boarding platform
  const platform = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.65, 9.6), mats.stoneMat);
  platform.position.set(22.9, 0.325, -9.0);
  const platTop = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.14, 9.7), mats.snowRoofMat);
  platTop.position.set(22.9, 0.66, -9.0);
  root.add(platform, platTop);
  const stationPlatform = dressCentralStationPlatform(root, textures, mats);

  // Vintage burgundy, black & brass Steam Locomotive + 2 richly lit Passenger Carriages
  const trainGroup = new THREE.Group();
  const loco = new THREE.Group();
  const trainRed = new THREE.MeshStandardMaterial({ color: '#7d1b28', roughness: 0.42, metalness: 0.28 });
  const trainDark = new THREE.MeshStandardMaterial({ color: '#1b1e24', roughness: 0.44, metalness: 0.62 });

  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.76, 0.78, 3.05, 18), trainDark);
  boiler.rotation.x = Math.PI / 2;
  boiler.position.set(0, 1.38, -0.78);
  // Gleaming brass boiler bands + steam dome!
  for (const bz of [-1.8, -0.8, 0.2]) {
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.79, 0.055, 8, 20), mats.brassMat);
    band.position.set(0, 1.38, bz);
    loco.add(band);
  }
  const steamDome = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), mats.brassMat);
  steamDome.position.set(0, 2.18, -0.65);

  const cab = new THREE.Mesh(new THREE.BoxGeometry(1.98, 2.35, 1.95), trainRed);
  cab.position.set(0, 1.72, 1.3);
  const cabRoof = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.2, 2.35), trainDark);
  cabRoof.position.set(0, 2.94, 1.3);
  const cabSnow = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 2.15), mats.snowRoofMat);
  cabSnow.position.set(0, 3.06, 1.3);
  // Glowing cab side windows
  for (const sx of [-1.0, 1.0]) {
    const cw = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.85), mats.windowMat);
    cw.position.set(sx, 2.08, 1.3);
    cw.rotation.y = sx > 0 ? Math.PI / 2 : -Math.PI / 2;
    loco.add(cw);
  }

  // Tall flared Victorian smokestack + iron cowcatcher
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.2, 1.25, 14), trainDark);
  stack.position.set(0, 2.48, -1.72);
  const stackRim = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.055, 8, 14), mats.brassMat);
  stackRim.rotation.x = Math.PI / 2;
  stackRim.position.set(0, 3.08, -1.72);
  const cowCatcher = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.85, 4), trainRed);
  cowCatcher.rotation.x = -Math.PI / 2;
  cowCatcher.rotation.z = Math.PI / 4;
  cowCatcher.scale.set(1.05, 1, 0.55);
  cowCatcher.position.set(0, 0.45, -2.55);

  const headlamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 10, 10),
    new THREE.MeshStandardMaterial({ color: '#fff5ce', emissive: '#ffbf50', emissiveIntensity: 3.0 })
  );
  headlamp.position.set(0, 1.62, -2.35);
  addGlowSprite(loco, textures, 0, 1.62, -2.55, 3.6, 0.82, '#ffd47e');

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.88, 0.52, 4.6), trainDark);
  chassis.position.set(0, 0.52, -0.05);
  for (const sx of [-0.94, 0.94]) {
    for (const wz of [-1.45, -0.3, 0.85, 1.8]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.14, 14), trainRed);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(sx, 0.42, wz);
      loco.add(wheel);
    }
  }
  loco.add(boiler, steamDome, cab, cabRoof, cabSnow, stack, stackRim, cowCatcher, headlamp, chassis);

  // Billowing curved steam plume sprites trailing straight out of the smokestack!
  const trainSteamPuffs: THREE.Sprite[] = [];
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: textures.snowflakeSprite,
        color: '#dde6f5',
        transparent: true,
        opacity: 0.55 - i * 0.08,
        depthWrite: false,
      })
    );
    sp.position.set(0, 3.6 + i * 0.55, -1.6 + i * 1.15);
    const sc = 1.15 + i * 0.78;
    sp.scale.set(sc, sc * 0.85, 1);
    trainSteamPuffs.push(sp);
    loco.add(sp);
  }
  trainGroup.add(loco);

  const makeCarriage = (zOffset: number, variant: 'standard' | 'observation' | 'festive') => {
    const car = new THREE.Group();
    car.position.z = zOffset;
    const bodyColor = variant === 'observation' ? '#183b32' : variant === 'festive' ? '#681d2a' : '#7d1b28';
    const bodyMat = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.42, metalness: 0.28 });
    const floor = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.36, 3.9), trainDark);
    floor.position.y = 0.52;
    // Patterned interior carpet runner
    const runner = new THREE.Mesh(
      new THREE.PlaneGeometry(0.72, 3.5),
      new THREE.MeshStandardMaterial({ map: textures.hearthRug, roughness: 0.92 })
    );
    runner.rotation.x = -Math.PI / 2;
    runner.position.y = 0.715;
    const lowerWall = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.82, 3.9), bodyMat);
    lowerWall.position.y = 1.06;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.08, 3.94), mats.brassMat);
    stripe.position.y = 1.38;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.24, 4.1), trainDark);
    roof.position.y = 2.55;
    const clerestory = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.2, 3.5), bodyMat);
    clerestory.position.y = 2.74;
    const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.14, 3.9), mats.snowRoofMat);
    roofSnow.position.y = 2.76;
    // Couplings connecting carriages smoothly
    const coupling = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.16, 0.65), trainDark);
    coupling.position.set(0, 0.55, -2.18);
    // Warmly glowing exterior window strips + brass stanchions + curtains
    for (const sx of [-0.96, 0.96]) {
      const posts = variant === 'observation' ? [-1.55, 1.55] : [-1.25, 0, 1.25];
      for (const pz of posts) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.12, 0.2), mats.brassMat);
        pillar.position.set(sx, 1.94, pz);
        car.add(pillar);
      }
      const glowBand = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, variant === 'observation' ? 1.06 : 0.92),
        new THREE.MeshBasicMaterial({ color: '#ffca6b', transparent: true, opacity: variant === 'observation' ? 0.24 : 0.42, side: THREE.DoubleSide })
      );
      glowBand.position.set(sx, 1.94, 0);
      glowBand.rotation.y = Math.PI / 2;
      car.add(glowBand);
      // Overhead brass luggage rack rail
      const rack = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 3.0, 6), mats.brassMat);
      rack.rotation.x = Math.PI / 2;
      rack.position.set(sx * 0.72, 2.18, 0);
      car.add(rack);
    }
    // Upholstered seats + brass armrest trim + small tables
    const seatMat = new THREE.MeshStandardMaterial({
      color: variant === 'observation' ? '#264f42' : variant === 'festive' ? '#7a1f2d' : '#5c1724',
      roughness: 0.78,
    });
    const benchL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 2.8), seatMat);
    benchL.position.set(-0.62, 0.9, 0);
    const benchR = benchL.clone();
    benchR.position.x = 0.62;
    const tinyTable = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.05, 0.65), mats.darkWoodMat);
    tinyTable.position.set(0.02, 1.06, -0.75);
    const luggage = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.44), new THREE.MeshStandardMaterial({ color: '#6b3e24', roughness: 0.72 }));
    luggage.position.set(-0.64, 2.28, -0.9);
    if (variant === 'festive') {
      const carGar = makeGarlandSwag(1.5, 0.14, mats, 4);
      carGar.position.set(0, 2.38, -1.65);
      car.add(carGar);
      const miniGift = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.24), new THREE.MeshStandardMaterial({ color: '#183b32', roughness: 0.55 }));
      miniGift.position.set(0.02, 1.18, -0.75);
      car.add(miniGift);
    }
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 8), new THREE.MeshStandardMaterial({ color: '#ffe5a3', emissive: '#ffaa38', emissiveIntensity: 2.2 }));
    lamp.position.set(0, 2.28, 0);
    // Sliding passenger doors (animate open at station stops!)
    const doorMat = new THREE.MeshStandardMaterial({ color: '#5c1724', roughness: 0.48, metalness: 0.25 });
    const dLeft = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.38, 0.56), doorMat);
    dLeft.position.set(-0.98, 1.62, -0.28);
    const dRight = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.38, 0.56), doorMat);
    dRight.position.set(-0.98, 1.62, 0.28);
    trainDoors.push({ left: dLeft, right: dRight });
    car.add(floor, runner, lowerWall, stripe, roof, clerestory, roofSnow, coupling, benchL, benchR, tinyTable, luggage, lamp, dLeft, dRight);
    addGlowSprite(car, textures, 0, 1.85, 0, 4.4, 0.35, '#ffbe62');
    return car;
  };
  // Articulated 3-carriage Alpine Express — each car tracks the arc-length spline independently!
  const totalTrainArcLen = getTrainArcLength(TRAIN_WAYPOINTS);
  const carriageSpecs: Array<{ offsetMeters: number; variant: 'standard' | 'observation' | 'festive' }> = [
    { offsetMeters: 4.95, variant: 'standard' },
    { offsetMeters: 9.3, variant: 'observation' },
    { offsetMeters: 13.65, variant: 'festive' },
  ];
  const carriageEntries: Array<{ group: THREE.Group; offsetMeters: number }> = [];
  const carriageGroups: THREE.Group[] = [];
  const carriageAnchors: THREE.Object3D[] = [];
  for (const spec of carriageSpecs) {
    const car = makeCarriage(0, spec.variant);
    const anchor = new THREE.Object3D();
    anchor.position.set(-0.32, 1.72, 0);
    car.add(anchor);
    carriageAnchors.push(anchor);
    carriageGroups.push(car);
    carriageEntries.push({ group: car, offsetMeters: spec.offsetMeters });
    root.add(car);
  }
  const carriageRideAnchor = carriageAnchors[0];
  root.add(trainGroup);

  // 10. Jagged Sculpted Alpine Mountain Ridge framing the rear arc!
  root.add(buildAlpineMountains());

  // 11. Dense 5-Tier Snow-Covered Evergreen Pine Groves (InstancedMesh synced 1:1 with colliders!)
  const treeCoords = getVillageTreePositions();

  const count = treeCoords.length;
  const trunkInst = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.16, 0.28, 1.35, 6), mats.darkWoodMat, count);
  const pineGeo1 = createScallopedPineTierGeo(1.72, 2.25, 9);
  const pineGeo2 = createScallopedPineTierGeo(1.38, 2.05, 8);
  const pineGeo3 = createScallopedPineTierGeo(1.04, 1.85, 8);
  const pineGeo4 = createScallopedPineTierGeo(0.72, 1.55, 7);
  const pineSnowGeo1 = createScallopedPineTierGeo(1.48, 0.95, 9);
  const pineSnowGeo2 = createScallopedPineTierGeo(0.86, 0.85, 7);
  const foliageMat = new THREE.MeshStandardMaterial({ color: '#1a4235', roughness: 0.9 });

  const pineInst1 = new THREE.InstancedMesh(pineGeo1, foliageMat, count);
  const pineInst2 = new THREE.InstancedMesh(pineGeo2, foliageMat, count);
  const pineInst3 = new THREE.InstancedMesh(pineGeo3, foliageMat, count);
  const pineInst4 = new THREE.InstancedMesh(pineGeo4, foliageMat, count);
  const pineSnow1 = new THREE.InstancedMesh(pineSnowGeo1, mats.snowRoofMat, count);
  const pineSnow2 = new THREE.InstancedMesh(pineSnowGeo2, mats.snowRoofMat, count);

  const dummy = new THREE.Object3D();
  const tint = new THREE.Color();
  treeCoords.forEach(([x, z, s], i) => {
    dummy.position.set(x, 0.68 * s, z);
    dummy.rotation.set(0, i * 1.17, 0);
    dummy.scale.set(s, s, s);
    dummy.updateMatrix();
    trunkInst.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 1.85 * s, z);
    dummy.updateMatrix();
    pineInst1.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 2.25 * s, z);
    dummy.updateMatrix();
    pineSnow1.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 2.95 * s, z);
    dummy.rotation.y += 0.5;
    dummy.updateMatrix();
    pineInst2.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 3.95 * s, z);
    dummy.rotation.y += 0.5;
    dummy.updateMatrix();
    pineInst3.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 4.82 * s, z);
    dummy.updateMatrix();
    pineInst4.setMatrixAt(i, dummy.matrix);

    dummy.position.set(x, 5.15 * s, z);
    dummy.updateMatrix();
    pineSnow2.setMatrixAt(i, dummy.matrix);

    tint.setHSL(0.42 + (i % 5) * 0.008, 0.36, 0.16 + (i % 4) * 0.03);
    [pineInst1, pineInst2, pineInst3, pineInst4].forEach((inst) => inst.setColorAt(i, tint));
  });
  [trunkInst, pineInst1, pineInst2, pineInst3, pineInst4, pineSnow1, pineSnow2].forEach((inst) => {
    inst.instanceMatrix.needsUpdate = true;
    if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
    inst.computeBoundingSphere();
    root.add(inst);
  });

  // 12. Starlight Overlook raised wooden deck
  const overlook = new THREE.Group();
  overlook.position.set(-22.8, 0, 6.0);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(6.2, 2.1, 6.8), mats.stoneMat);
  deck.position.y = 1.05;
  const deckTop = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.18, 7.0), mats.woodFloorMat);
  deckTop.position.y = 2.1;
  const ramp = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.22, 2.8), mats.darkWoodMat);
  ramp.position.set(2.9, 1.0, 0);
  ramp.rotation.z = 0.85;
  const rail = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.9, 0.15), mats.darkWoodMat);
  rail.position.set(0, 2.6, 3.35);
  const railBack = rail.clone();
  railBack.position.z = -3.35;
  overlook.add(deck, deckTop, ramp, rail, railBack);
  root.add(overlook);

  // 13. Ornate Victorian Street Lanterns with Evergreen Wreaths & Warm Glow Halos (matching Panel 6!)
  const lampCoords: Array<[number, number]> = [
    [-4.8, 4.8], [4.8, 4.8], [-4.8, -4.8], [4.8, -4.8],
    [-8.6, 1.2], [-8.6, 4.8], [-6.8, 13.6], [7.2, 13.2],
    [16.2, 13.5], [16.5, -4.2], [-10.2, -9.2], [2.2, -12.6],
    [1.8, 8.8], [-1.8, 15.6],
  ];
  const lampSprites: THREE.Sprite[] = [];
  const lampPools: THREE.Mesh[] = [];
  const lampGlowMat = new THREE.MeshStandardMaterial({
    color: '#fff6cf',
    emissive: new THREE.Color('#ffba4f'),
    emissiveIntensity: 2.8,
  });
  for (const [lx, lz] of lampCoords) {
    const lamp = new THREE.Group();
    lamp.position.set(lx, 0, lz);
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.55, 8), mats.ironMat);
    foot.position.y = 0.275;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.1, 3.25, 8), mats.ironMat);
    pole.position.y = 1.65;
    const lanternHousing = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.18, 0.52, 6), lampGlowMat);
    lanternHousing.position.y = 3.55;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.36, 0.3, 6), mats.ironMat);
    cap.position.y = 3.92;
    const capSnow = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.16, 6), mats.snowRoofMat);
    capSnow.position.y = 4.02;
    const w = createWreath(mats, 0.24);
    w.position.set(0, 2.55, 0.14);
    lamp.add(foot, pole, lanternHousing, cap, capSnow, w);
    const sprite = addGlowSprite(lamp, textures, 0, 3.55, 0, 4.4, 0.62, '#ffbe58');
    lampSprites.push(sprite);
    // Subtle warm golden light pool on cobblestones directly beneath lamp!
    const pool = new THREE.Mesh(
      new THREE.PlaneGeometry(3.8, 3.8),
      new THREE.MeshBasicMaterial({
        map: textures.softGlow,
        color: '#ffb44a',
        transparent: true,
        opacity: 0.24,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = 0.085;
    lampPools.push(pool);
    lamp.add(pool);
    root.add(lamp);
  }

  // Overhead evergreen-and-fairy-bulb garlands linking the 4 inner square lantern posts
  const innerPosts: Array<[number, number]> = [
    [-4.8, 4.8],
    [4.8, 4.8],
    [4.8, -4.8],
    [-4.8, -4.8],
  ];
  for (let i = 0; i < innerPosts.length; i++) {
    const [ax, az] = innerPosts[i];
    const [bx, bz] = innerPosts[(i + 1) % innerPosts.length];
    const span = Math.hypot(bx - ax, bz - az);
    const swag = makeGarlandSwag(span, 0.44, mats, 9);
    swag.position.set((ax + bx) / 2, 3.22, (az + bz) / 2);
    swag.rotation.y = Math.atan2(-(bz - az), bx - ax);
    root.add(swag);
  }

  // Hand-painted wooden village direction signpost (matching Panel 6!)
  const sign = new THREE.Group();
  sign.position.set(2.8, 0, 8.8);
  const sBase = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.2, 8), mats.stoneMat);
  sBase.position.y = 0.1;
  const sPost = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.48, 8), mats.darkWoodMat);
  sPost.position.y = 1.24;
  const sFinial = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 8), mats.brassMat);
  sFinial.position.y = 2.52;
  const makeSignBoard = (tex: THREE.CanvasTexture, width: number, y: number, xOffset: number, ry: number) => {
    const bg = new THREE.Group();
    bg.position.set(xOffset, y, 0);
    bg.rotation.y = ry;
    const plank = new THREE.Mesh(new THREE.BoxGeometry(width, 0.34, 0.08), mats.darkWoodMat);
    const faceMat = new THREE.MeshStandardMaterial({ color: '#ffffff', map: tex, roughness: 0.72 });
    const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.06, 0.28), faceMat);
    frontFace.position.z = 0.042;
    const backFace = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.06, 0.28), faceMat);
    backFace.position.z = -0.042;
    backFace.rotation.y = Math.PI;
    bg.add(plank, frontFace, backFace);
    return bg;
  };
  const board1 = makeSignBoard(textures.squareSignRight, 1.48, 2.02, 0.48, 0.22);
  const board2 = makeSignBoard(textures.squareSignLeft, 1.42, 1.62, -0.44, -0.32);
  sign.add(sBase, sPost, sFinial, board1, board2);
  root.add(sign);

  // Cute varied village snowmen (different scales, scarves, hats, coal eyes & buttons — never clones!)
  const makeSnowman = (x: number, z: number, ry: number, sc: number, scarfHex: string, hatKind: 'tophat' | 'beanie' | 'bucket') => {
    const sm = new THREE.Group();
    sm.position.set(x, 0, z);
    sm.rotation.y = ry;
    sm.scale.setScalar(sc);
    const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 12), mats.snowRoofMat);
    b1.position.y = 0.45;
    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.37, 14, 12), mats.snowRoofMat);
    b2.position.y = 1.12;
    const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 12), mats.snowRoofMat);
    b3.position.y = 1.58;
    const scarfMat = new THREE.MeshStandardMaterial({ color: scarfHex, roughness: 0.88 });
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 8, 14), scarfMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.38;
    const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.28, 0.04), scarfMat);
    scarfTail.position.set(0.16, 1.24, -0.2);
    scarfTail.rotation.z = -0.24;
    const coalMat = new THREE.MeshStandardMaterial({ color: '#1b1b1f', roughness: 0.72 });
    for (const ex of [-0.08, 0.08]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), coalMat);
      eye.position.set(ex, 1.65, -0.22);
      sm.add(eye);
    }
    for (let bi = 0; bi < 3; bi++) {
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 8), coalMat);
      btn.position.set(0, 1.24 - bi * 0.14, -0.34);
      sm.add(btn);
    }
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.048, 0.24, 8), new THREE.MeshStandardMaterial({ color: '#df6c20', roughness: 0.7 }));
    nose.rotation.x = -Math.PI / 2;
    nose.position.set(0, 1.58, -0.3);
    if (hatKind === 'tophat') {
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 12), mats.ironMat);
      brim.position.y = 1.79;
      const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.3, 12), mats.ironMat);
      hat.position.y = 1.94;
      sm.add(brim, hat);
    } else if (hatKind === 'beanie') {
      const dome = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), scarfMat);
      dome.position.y = 1.72;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.045, 8, 14), mats.creamTrimMat);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 1.74;
      const pom = new THREE.Mesh(new THREE.SphereGeometry(0.065, 8, 8), mats.creamTrimMat);
      pom.position.y = 1.98;
      sm.add(dome, rim, pom);
    } else {
      const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.26, 12), new THREE.MeshStandardMaterial({ color: '#6b7280', metalness: 0.7, roughness: 0.35 }));
      bucket.position.set(0.03, 1.88, 0);
      bucket.rotation.z = -0.18;
      sm.add(bucket);
    }
    for (const s of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.58, 6), mats.darkWoodMat);
      arm.position.set(s * 0.48, 1.16, 0);
      arm.rotation.z = s * 1.15;
      sm.add(arm);
    }
    sm.add(b1, b2, b3, scarf, scarfTail, nose);
    return sm;
  };
  root.add(
    makeSnowman(-4.2, 10.6, 0.4, 0.96, '#8c2230', 'tophat'),
    makeSnowman(4.2, 11.4, -0.5, 0.78, '#183b32', 'beanie'),
    makeSnowman(15.2, 8.8, -1.0, 1.06, '#263850', 'bucket')
  );

  // Benches matching SEAT_ANCHORS
  const makeBench = (x: number, z: number, ry: number) => {
    const bn = new THREE.Group();
    bn.position.set(x, 0, z);
    bn.rotation.y = ry;
    const seat = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.1, 0.56), mats.darkWoodMat);
    seat.position.y = 0.48;
    const back = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.5, 0.08), mats.darkWoodMat);
    back.position.set(0, 0.78, 0.24);
    const legL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.52), mats.ironMat);
    legL.position.set(-0.64, 0.24, 0);
    const legR = legL.clone();
    legR.position.x = 0.64;
    bn.add(seat, back, legL, legR);
    return bn;
  };
  root.add(makeBench(-4.2, 3.4, -Math.PI * 0.35), makeBench(4.4, 13.4, -Math.PI * 0.5));

  // 14. Collectible Keepsakes
  for (const col of COLLECTIBLES) {
    const cg = new THREE.Group();
    cg.position.set(col.x, col.y, col.z);
    const gem = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 1),
      new THREE.MeshStandardMaterial({
        color: col.color,
        emissive: new THREE.Color(col.color),
        emissiveIntensity: 0.9,
        metalness: 0.65,
        roughness: 0.2,
      })
    );
    cg.add(gem);
    addGlowSprite(cg, textures, 0, 0, 0, 1.35, 0.75, col.color);
    collectibleMeshes.set(col.id, cg);
    root.add(cg);
  }

  // 15. Sculpted Victorian Santa Sleigh + 6 Articulated Reindeer Team with Reins & Harnesses
  const sleighGroup = new THREE.Group();
  const sleighCrimson = new THREE.MeshStandardMaterial({ color: '#8a1a2a', roughness: 0.36, metalness: 0.22 });
  const sleighVelvet = new THREE.MeshStandardMaterial({ color: '#58111b', roughness: 0.88 });
  const reindeerCoat = new THREE.MeshStandardMaterial({ color: '#7a4f31', roughness: 0.82 });
  const reindeerLight = new THREE.MeshStandardMaterial({ color: '#b58d67', roughness: 0.86 });
  const antlerMat = new THREE.MeshStandardMaterial({ color: '#dfd2b8', roughness: 0.68 });
  const reinMat = new THREE.MeshStandardMaterial({ color: '#a82632', roughness: 0.55, metalness: 0.15 });
  const hoofMat = new THREE.MeshStandardMaterial({ color: '#241c18', roughness: 0.75 });
  const santaRedMat = new THREE.MeshStandardMaterial({ color: '#a31c24', roughness: 0.68 });
  const santaFurMat = new THREE.MeshStandardMaterial({ color: '#f3eee4', roughness: 0.92 });

  // Curled brass sleigh runners + iron struts
  for (const rx of [-0.72, 0.72]) {
    const runnerCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(rx, -0.58, 1.48),
      new THREE.Vector3(rx, -0.62, 0.5),
      new THREE.Vector3(rx, -0.62, -0.85),
      new THREE.Vector3(rx, -0.45, -1.42),
      new THREE.Vector3(rx, -0.05, -1.64),
      new THREE.Vector3(rx, 0.12, -1.46),
    ]);
    const runnerMesh = new THREE.Mesh(new THREE.TubeGeometry(runnerCurve, 24, 0.055, 8, false), mats.brassMat);
    sleighGroup.add(runnerMesh);
    for (const sz of [-0.85, 0.1, 0.95]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.42, 6), mats.brassMat);
      strut.position.set(rx, -0.41, sz);
      sleighGroup.add(strut);
    }
  }
  // Sculpted side panels (extruded curved Victorian silhouette)
  const sleighShape = new THREE.Shape();
  sleighShape.moveTo(-1.28, -0.18);
  sleighShape.lineTo(1.22, -0.18);
  sleighShape.quadraticCurveTo(1.48, 0.42, 1.18, 0.96);
  sleighShape.quadraticCurveTo(0.88, 1.12, 0.62, 0.62);
  sleighShape.quadraticCurveTo(0.28, 0.28, -0.55, 0.34);
  sleighShape.quadraticCurveTo(-1.05, 0.4, -1.25, 0.76);
  sleighShape.quadraticCurveTo(-1.42, 0.56, -1.28, -0.18);
  const sideGeo = new THREE.ExtrudeGeometry(sleighShape, {
    depth: 0.12,
    bevelEnabled: true,
    bevelThickness: 0.03,
    bevelSize: 0.03,
    bevelSegments: 2,
  });
  for (const sx of [-0.74, 0.62]) {
    const side = new THREE.Mesh(sideGeo, sleighCrimson);
    side.rotation.y = Math.PI / 2;
    side.position.set(sx, 0, 0);
    sleighGroup.add(side);
  }
  const sleighFloor = new THREE.Mesh(new THREE.BoxGeometry(1.36, 0.16, 2.38), sleighCrimson);
  sleighFloor.position.set(0, -0.14, 0);
  const sleighBack = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.98, 0.18), sleighCrimson);
  sleighBack.position.set(0, 0.4, 1.16);
  sleighBack.rotation.x = -0.22;
  const sleighFrontDash = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.62, 0.16), sleighCrimson);
  sleighFrontDash.position.set(0, 0.2, -1.16);
  sleighFrontDash.rotation.x = 0.28;
  const sleighTrimDash = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.09, 0.2), mats.brassMat);
  sleighTrimDash.position.set(0, 0.52, -1.22);
  const sleighSeat = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.24, 0.72), sleighVelvet);
  sleighSeat.position.set(0, 0.12, 0.28);
  // Front glowing carriage lantern
  const dashLantern = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 0.08, 0.24, 8),
    new THREE.MeshStandardMaterial({ color: '#fff1c1', emissive: '#ffaa38', emissiveIntensity: 2.6 })
  );
  dashLantern.position.set(0, 0.66, -1.28);
  // Santa seated comfortably holding the reins!
  const santa = new THREE.Group();
  santa.position.set(0, 0.22, 0.24);
  const santaTorso = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), santaRedMat);
  santaTorso.scale.set(1.05, 1.12, 0.92);
  santaTorso.position.y = 0.34;
  const santaBelt = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.045, 8, 16), hoofMat);
  santaBelt.rotation.x = Math.PI / 2;
  santaBelt.position.y = 0.26;
  const santaCollar = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 8, 14), santaFurMat);
  santaCollar.rotation.x = Math.PI / 2;
  santaCollar.position.y = 0.64;
  const santaHead = new THREE.Mesh(new THREE.SphereGeometry(0.17, 12, 10), new THREE.MeshStandardMaterial({ color: '#f2c8aa', roughness: 0.7 }));
  santaHead.position.y = 0.8;
  const santaBeard = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.24, 10), santaFurMat);
  santaBeard.rotation.x = Math.PI;
  santaBeard.position.set(0, 0.67, -0.1);
  const santaHat = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.32, 10), santaRedMat);
  santaHat.position.set(0, 1.0, 0.04);
  santaHat.rotation.x = 0.28;
  const santaPom = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 8), santaFurMat);
  santaPom.position.set(0, 1.15, 0.12);
  santa.add(santaTorso, santaBelt, santaCollar, santaHead, santaBeard, santaHat, santaPom);
  // Overflowing gift sack + wrapped festive presents in rear boot
  const giftSack = new THREE.Mesh(new THREE.SphereGeometry(0.42, 10, 10), new THREE.MeshStandardMaterial({ color: '#7d4a2a', roughness: 0.92 }));
  giftSack.scale.set(1.15, 0.88, 0.95);
  giftSack.position.set(-0.18, 0.36, 0.82);
  const gift1 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.32), new THREE.MeshStandardMaterial({ color: '#1b5a42', roughness: 0.5 }));
  gift1.position.set(0.28, 0.34, 0.8);
  const gift2 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.24), new THREE.MeshStandardMaterial({ color: '#d4a64a', roughness: 0.45 }));
  gift2.position.set(0.12, 0.62, 0.86);
  // Brass front harness yoke bar
  const yokeBar = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.56, 8), mats.brassMat);
  yokeBar.rotation.z = Math.PI / 2;
  yokeBar.position.set(0, 0.22, -1.52);

  sleighGroup.add(sleighFloor, sleighBack, sleighFrontDash, sleighTrimDash, sleighSeat, dashLantern, santa, giftSack, gift1, gift2, yokeBar);

  // Build 6 sculpted articulated reindeer (3 pairs) with branching antlers, brass collars, and Rudolph nose!
  const reindeerRigs: Array<{
    group: THREE.Group;
    legs: THREE.Group[];
    baseY: number;
    phase: number;
  }> = [];

  const makeReindeer = (isRudolph: boolean, x: number, y: number, z: number, phase: number) => {
    const deer = new THREE.Group();
    deer.position.set(x, y, z);

    // Barrel torso + rounded chest & rump
    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.92, 12), reindeerCoat);
    torso.rotation.x = Math.PI / 2;
    torso.position.set(0, 0.14, 0);
    const chest = new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 10), reindeerLight);
    chest.position.set(0, 0.16, -0.44);
    const rump = new THREE.Mesh(new THREE.SphereGeometry(0.23, 10, 10), reindeerCoat);
    rump.position.set(0, 0.14, 0.42);
    const tail = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.22, 8), reindeerLight);
    tail.rotation.x = Math.PI * 0.62;
    tail.position.set(0, 0.28, 0.62);

    // Neck + sculpted head + snout + ears
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.17, 0.56, 10), reindeerCoat);
    neck.position.set(0, 0.44, -0.48);
    neck.rotation.x = 0.42;
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.032, 8, 14), mats.brassMat);
    collar.position.set(0, 0.34, -0.42);
    collar.rotation.x = Math.PI * 0.36;
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 10), reindeerCoat);
    head.scale.set(0.88, 0.95, 1.2);
    head.position.set(0, 0.72, -0.64);
    const snout = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.24, 8), reindeerLight);
    snout.rotation.x = Math.PI / 2 + 0.18;
    snout.position.set(0, 0.68, -0.82);

    const noseMat = isRudolph
      ? new THREE.MeshStandardMaterial({ color: '#ff3030', emissive: '#ff1f1f', emissiveIntensity: 3.4, roughness: 0.2 })
      : new THREE.MeshStandardMaterial({ color: '#241a16', roughness: 0.4 });
    const nose = new THREE.Mesh(new THREE.SphereGeometry(isRudolph ? 0.068 : 0.044, 10, 10), noseMat);
    nose.position.set(0, 0.67, -0.94);
    if (isRudolph) {
      addGlowSprite(deer, textures, 0, 0.67, -0.96, 1.05, 0.85, '#ff3a2d');
    }

    // Ears
    for (const ex of [-0.12, 0.12]) {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.16, 6), reindeerCoat);
      ear.position.set(ex, 0.84, -0.56);
      ear.rotation.z = ex < 0 ? 0.55 : -0.55;
      ear.rotation.x = 0.2;
      deer.add(ear);
    }

    // Branching sculpted antlers
    for (const side of [-1, 1]) {
      const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 0.52, 6), antlerMat);
      beam.position.set(side * 0.16, 1.0, -0.56);
      beam.rotation.z = -side * 0.48;
      beam.rotation.x = -0.18;
      const tine1 = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.018, 0.24, 5), antlerMat);
      tine1.position.set(side * 0.22, 1.08, -0.68);
      tine1.rotation.x = -0.82;
      const tine2 = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.016, 0.22, 5), antlerMat);
      tine2.position.set(side * 0.3, 1.18, -0.52);
      tine2.rotation.z = -side * 0.22;
      tine2.rotation.x = 0.25;
      deer.add(beam, tine1, tine2);
    }

    // 4 articulated running legs pivoted at shoulders/hips
    const legs: THREE.Group[] = [];
    const legSpecs: Array<[number, number]> = [
      [-0.14, -0.34],
      [0.14, -0.34],
      [-0.14, 0.34],
      [0.14, 0.34],
    ];
    for (const [lx, lz] of legSpecs) {
      const legPivot = new THREE.Group();
      legPivot.position.set(lx, 0.06, lz);
      const upper = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.042, 0.34, 7), reindeerCoat);
      upper.position.y = -0.16;
      const lower = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.32, 7), reindeerLight);
      lower.position.y = -0.44;
      const hoof = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.044, 0.08, 7), hoofMat);
      hoof.position.y = -0.6;
      legPivot.add(upper, lower, hoof);
      deer.add(legPivot);
      legs.push(legPivot);
    }

    // Brass jingle bells on collar
    for (const bx of [-0.14, 0, 0.14]) {
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), mats.brassMat);
      bell.position.set(bx, 0.21, -0.55);
      deer.add(bell);
    }

    deer.add(torso, chest, rump, tail, neck, collar, head, snout, nose);
    sleighGroup.add(deer);
    reindeerRigs.push({ group: deer, legs, baseY: y, phase });
  };

  const pairZList = [-3.15, -4.95, -6.75];
  pairZList.forEach((pz, pi) => {
    makeReindeer(pi === 2, -0.62, 0.05, pz, pi * 0.9);
    makeReindeer(false, 0.62, 0.05, pz, pi * 0.9 + 0.45);
  });

  // Visible crimson & gold harness traces + reins connecting every pair back to sleigh yoke & Santa's hands!
  for (const sx of [-0.62, 0.62]) {
    const traceCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 1.12, 0.22, -1.52),
      new THREE.Vector3(sx, 0.28, -2.35),
      new THREE.Vector3(sx, 0.34, -3.57),
      new THREE.Vector3(sx, 0.34, -5.37),
      new THREE.Vector3(sx, 0.34, -7.17),
    ]);
    sleighGroup.add(new THREE.Mesh(new THREE.TubeGeometry(traceCurve, 28, 0.024, 6, false), reinMat));

    const upperReinCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.25, 0.56, -0.18),
      new THREE.Vector3(sx * 0.85, 0.68, -1.35),
      new THREE.Vector3(sx, 0.62, -3.57),
      new THREE.Vector3(sx, 0.62, -5.37),
      new THREE.Vector3(sx, 0.68, -7.52),
    ]);
    sleighGroup.add(new THREE.Mesh(new THREE.TubeGeometry(upperReinCurve, 28, 0.016, 6, false), mats.brassMat));
  }
  // Crossbar whiffletrees between each reindeer pair
  for (const pz of pairZList) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 1.32, 6), mats.brassMat);
    bar.rotation.z = Math.PI / 2;
    bar.position.set(0, 0.34, pz - 0.42);
    sleighGroup.add(bar);
  }

  const updateSleighGait = (time: number, moving: boolean) => {
    for (const rig of reindeerRigs) {
      if (moving) {
        const g = time * 6.5 + rig.phase;
        rig.group.position.y = rig.baseY + Math.sin(g) * 0.14;
        rig.group.rotation.x = Math.cos(g) * 0.08;
        rig.legs[0].rotation.x = Math.sin(g) * 0.68;
        rig.legs[1].rotation.x = Math.sin(g + 0.35) * 0.68;
        rig.legs[2].rotation.x = -Math.sin(g) * 0.72;
        rig.legs[3].rotation.x = -Math.sin(g + 0.35) * 0.72;
      } else {
        rig.group.position.y = rig.baseY + Math.sin(time * 1.4 + rig.phase) * 0.02;
        rig.group.rotation.x = 0;
        rig.legs.forEach((l) => (l.rotation.x = 0));
      }
    }
  };

  addGlowSprite(sleighGroup, textures, 0, 0.5, -1.2, 6.2, 0.65, '#ffd278');
  root.add(sleighGroup);

  // Subtle chimney smoke puffs
  chimneyPositions.slice(0, 9).forEach((pos) => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: textures.snowflakeSprite, color: '#ced8eb', transparent: true, opacity: 0.3, depthWrite: false })
    );
    sp.position.copy(pos);
    sp.scale.set(1.6, 1.6, 1);
    smokePuffs.push(sp);
    root.add(sp);
  });

  const setTrainDoors = (openAmt: number) => {
    const shift = openAmt * 0.48;
    for (const d of trainDoors) {
      d.left.position.z = -0.28 - shift;
      d.right.position.z = 0.28 + shift;
    }
  };

  const setTreeLightsOn = (on: boolean) => {
    treeLightsEnabled = on;
  };

  const setDoorOpen = (doorId: string, openAmt: number) => {
    const entry = doorPivots.get(doorId);
    if (!entry) return;
    const clamped = Math.max(0, Math.min(1, openAmt));
    // Swing inward cleanly around real side hinges (~100 deg)
    entry.left.rotation.y = clamped * 1.72;
    entry.right.rotation.y = -clamped * 1.72;
  };

  const setCafeServedItem = (type: HeldItemType, color: string, accent: string) => {
    while (livingRefs.cafeServedCup.children.length > 0) {
      const old = livingRefs.cafeServedCup.children[0];
      livingRefs.cafeServedCup.remove(old);
      old.traverse((node) => {
        if ((node as THREE.Mesh).isMesh) {
          const m = node as THREE.Mesh;
          m.geometry?.dispose();
          const mat = m.material;
          if (Array.isArray(mat)) mat.forEach((mm) => mm.dispose());
          else mat?.dispose();
        }
      });
    }
    if (type) {
      livingRefs.cafeServedCup.add(createHeldItemMesh(type, color, textures, accent));
    }
  };

  const setFireplaceLevel = (level: number, time: number) => {
    const clamped = Math.max(0, Math.min(1, level));
    for (let i = 0; i < fireFlames.length; i++) {
      const f = fireFlames[i];
      f.visible = clamped > 0.03;
      const pulse = (0.82 + Math.sin(time * 9.5 + i * 2.1) * 0.22) * clamped;
      f.scale.set((0.92 + Math.sin(time * 7 + i) * 0.1) * Math.max(0.25, clamped), Math.max(0.05, pulse), 1);
    }
    if (livingRefs.fireplaceLight) {
      livingRefs.fireplaceLight.intensity = clamped * (38 + Math.sin(time * 8.5) * 4.5);
    }
  };

  // 16. New 1000/1000 Magical Destinations (Snowman Garden, Radio Parlour, Dance Hall, Conservatory, Photo Atelier, Tree Gifts)
  const newDestinations = buildNewDestinations(root, textures, mats);

  // Per-frame lightweight animation updater
  const updateAnimations = (
    time: number,
    trainT: number,
    treeLightsOn = treeLightsEnabled,
    driveSleigh = true,
    isPlayingRadio = true
  ) => {
    newDestinations.animate(time, isPlayingRadio);
    for (let i = 0; i < treeLights.length; i++) {
      const m = treeLights[i].material as THREE.MeshStandardMaterial;
      m.emissiveIntensity = treeLightsOn ? 1.9 + Math.sin(time * 2.5 + i * 0.9) * 0.65 : 0.05;
    }

    const tr = getTrainSplinePosition(TRAIN_WAYPOINTS, trainT);
    trainGroup.position.set(tr.pos.x, tr.pos.y, tr.pos.z);
    trainGroup.rotation.set(tr.pitch, tr.yaw, 0);

    // Articulate every carriage independently along the arc-length spline so none swing off curved rails!
    for (const entry of carriageEntries) {
      const carT = ((trainT - entry.offsetMeters / totalTrainArcLen) % 1 + 1) % 1;
      const cr = getTrainSplinePosition(TRAIN_WAYPOINTS, carT);
      entry.group.position.set(cr.pos.x, cr.pos.y, cr.pos.z);
      entry.group.rotation.set(cr.pitch, cr.yaw, 0);
    }

    // Gentle billowing pulse on locomotive steam plume
    trainSteamPuffs.forEach((sp, i) => {
      const drift = Math.sin(time * 3.0 + i * 0.9) * 0.18;
      sp.position.x = drift;
      sp.position.y = 3.6 + i * 0.52 + Math.cos(time * 2.4 + i) * 0.12;
    });

    if (driveSleigh) {
      const sa = time * 0.11;
      sleighGroup.position.set(Math.sin(sa) * 28, 22 + Math.sin(sa * 2) * 2.5, Math.cos(sa) * 18 - 6);
      sleighGroup.rotation.y = Math.atan2(Math.cos(sa) * 28, -Math.sin(sa) * 18) + Math.PI;
      updateSleighGait(time, true);
    }

    collectibleMeshes.forEach((mesh, id) => {
      if (!mesh.visible) return;
      mesh.rotation.y = time * 1.4;
      mesh.position.y += Math.sin(time * 2.5 + id.length) * 0.002;
    });

    smokePuffs.forEach((sp, i) => {
      const base = chimneyPositions[i];
      const phase = (time * 0.22 + i * 0.37) % 1;
      sp.position.set(base.x + Math.sin(time * 0.6 + i) * 0.6 + phase * 1.4, base.y + phase * 4.5, base.z + phase * 0.5);
      const sc = 0.9 + phase * 2.4;
      sp.scale.set(sc, sc, 1);
      (sp.material as THREE.SpriteMaterial).opacity = (1 - phase) * 0.32;
    });
  };

  const setDayNightLevel = (nightAmt: number) => {
    const n = Math.max(0, Math.min(1, nightAmt));
    lampGlowMat.emissiveIntensity = 0.12 + n * 2.7;
    lampSprites.forEach((sp) => {
      (sp.material as THREE.SpriteMaterial).opacity = n * 0.62;
    });
    lampPools.forEach((p) => {
      (p.material as THREE.MeshBasicMaterial).opacity = n * 0.24;
    });
    mats.windowMat.emissiveIntensity = 0.14 + n * 1.45;
    mats.windowArchedMat.emissiveIntensity = 0.16 + n * 1.48;
    newDestinations.setDayNight(n);
  };

  // Mount isolated real 3D Cinema Auditorium (centered at x=120, y=0, z=0)
  const cinema = buildCinemaAuditorium(mats);

  return {
    root,
    trainGroup,
    carriageGroups,
    carriageRideAnchor,
    carriageAnchors,
    sleighGroup,
    treeLights,
    fireFlames,
    fireplaceLight: livingRefs.fireplaceLight,
    bellPivot,
    presentStack,
    cafeBarista: livingRefs.cafeBarista,
    cafeServedCup: livingRefs.cafeServedCup,
    cafeSteamSprite: livingRefs.cafeSteamSprite,
    workshopElves,
    setTrainDoors,
    setDoorOpen,
    setCafeServedItem,
    setTreeLightsOn,
    setFireplaceLevel,
    updateSnowman: newDestinations.updateSnowman,
    addUnderTreeGift: newDestinations.addUnderTreeGift,
    setGiftShopSequence: newDestinations.setGiftShopSequence,
    triggerPetReaction: newDestinations.triggerPetReaction,
    setDayNightLevel,
    updateStationBoard: stationPlatform.updateBoard,
    updateSleighGait,
    cinema,
    collectibleMeshes,
    smokePuffs,
    chimneyPositions,
    updateAnimations,
  };
}

function buildBuildingMesh(
  b: BuildingDef,
  textures: TextureBundle,
  mats: SharedMats,
  fireFlames: THREE.Mesh[],
  chimneyPositions: THREE.Vector3[],
  livingRefs: {
    fireplaceLight: THREE.PointLight | null;
    cafeBarista: VillageSceneHandles['cafeBarista'];
    cafeServedCup: THREE.Group;
    cafeSteamSprite: THREE.Sprite;
    doorPivots: Map<string, { left: THREE.Group; right: THREE.Group; baseYaw: number }>;
  }
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(b.centerX, 0, b.centerZ);
  g.rotation.y = b.rotationY;

  const isBrick = b.style === 'workshop' || b.style === 'station' || b.style === 'post';
  const wallMat = new THREE.MeshStandardMaterial(
    isBrick
      ? { color: '#e0cabd', map: textures.brickWall, roughness: 0.84 }
      : { color: b.wallColor, roughness: 0.84 }
  );
  const trimMat = new THREE.MeshStandardMaterial({ color: b.trimColor, roughness: 0.68 });

  // ── HERO LANDMARK: Gothic-Victorian Evermore Clock Tower ──
  if (b.style === 'clocktower') {
    const bw = b.width;
    const bd = b.depth;
    // Dressed stone plinth with 4 stout corner buttresses
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.9, 3.6, bd + 0.9), mats.stoneMat);
    plinth.position.y = 1.8;
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(bw, b.height - 2.2, bd), mats.stoneMat);
    shaft.position.y = b.height / 2 + 0.2;
    shaft.castShadow = true;
    g.add(plinth, shaft);

    // 4 vertical corner stone pilasters / buttresses climbing to clock deck
    for (const cx of [-bw / 2 - 0.12, bw / 2 + 0.12]) {
      for (const cz of [-bd / 2 - 0.12, bd / 2 + 0.12]) {
        const buttress = new THREE.Mesh(new THREE.BoxGeometry(0.75, b.height - 0.4, 0.75), mats.stoneMat);
        buttress.position.set(cx, (b.height - 0.4) / 2, cz);
        g.add(buttress);
        // Gothic corner pinnacle spires flanking the clock gallery!
        const pin = new THREE.Mesh(new THREE.ConeGeometry(0.45, 2.2, 4), mats.roofSlateMat);
        pin.position.set(cx, b.height + 0.9, cz);
        pin.rotation.y = Math.PI / 4;
        const pinCap = new THREE.Mesh(new THREE.SphereGeometry(0.14, 6, 6), mats.brassMat);
        pinCap.position.set(cx, b.height + 2.05, cz);
        g.add(pin, pinCap);
      }
    }

    // Horizontal stone string courses & projecting cornice
    for (const sy of [3.6, 8.2, b.height - 5.2, b.height - 0.6]) {
      const band = new THREE.Mesh(new THREE.BoxGeometry(bw + 1.1, 0.45, bd + 1.1), mats.creamTrimMat);
      band.position.y = sy;
      g.add(band);
    }

    // Tall glowing arched Gothic windows on mid shaft
    for (const wy of [5.8, 9.6]) {
      for (const [wx, wz, ry] of [
        [0, bd / 2 + 0.08, 0],
        [0, -bd / 2 - 0.08, Math.PI],
        [bw / 2 + 0.08, 0, Math.PI / 2],
        [-bw / 2 - 0.08, 0, -Math.PI / 2],
      ]) {
        const w = new THREE.Mesh(new THREE.PlaneGeometry(1.55, 2.45), mats.windowArchedMat);
        w.position.set(wx, wy, wz);
        w.rotation.y = ry;
        g.add(w);
      }
    }

    // Glowing arched entrance doorway facing square
    const door = new THREE.Mesh(new THREE.PlaneGeometry(1.85, 2.6), mats.windowArchedMat);
    door.position.set(0, 1.5, bd / 2 + 0.48);
    g.add(door);
    addGlowSprite(g, textures, 0, 1.6, bd / 2 + 1.2, 5.2, 0.52, '#ffbe58');

    // Steep octagonal Gothic spire + snow ridges + brass weathervane finial
    const spire = new THREE.Mesh(new THREE.ConeGeometry(bw * 0.72, b.roofHeight + 1.6, 8), mats.roofSlateMat);
    spire.position.y = b.height + (b.roofHeight + 1.6) / 2 - 0.4;
    const spireSnow = new THREE.Mesh(new THREE.ConeGeometry(bw * 0.62, b.roofHeight * 0.58, 8), mats.snowRoofMat);
    spireSnow.position.y = b.height + b.roofHeight * 0.78;
    const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.45, 0), mats.brassMat);
    finial.position.y = b.height + b.roofHeight + 1.45;
    g.add(spire, spireSnow, finial);

    // 4 Illuminated Roman numeral clock dials inside carved brass bezels!
    const clkMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: textures.clockFace,
      emissive: new THREE.Color('#ffcb6b'),
      emissiveMap: textures.clockFace,
      emissiveIntensity: 1.25,
      roughness: 0.25,
    });
    const faceGeo = new THREE.CircleGeometry(1.65, 28);
    const bezelGeo = new THREE.TorusGeometry(1.72, 0.16, 10, 28);
    [
      [0, b.height - 2.9, bd / 2 + 0.16, 0],
      [0, b.height - 2.9, -bd / 2 - 0.16, Math.PI],
      [bw / 2 + 0.16, b.height - 2.9, 0, Math.PI / 2],
      [-bw / 2 - 0.16, b.height - 2.9, 0, -Math.PI / 2],
    ].forEach(([fx, fy, fz, fry]) => {
      const f = new THREE.Mesh(faceGeo, clkMat);
      f.position.set(fx, fy, fz);
      f.rotation.y = fry;
      const bz = new THREE.Mesh(bezelGeo, mats.brassMat);
      bz.position.set(fx, fy, fz);
      bz.rotation.y = fry;
      g.add(f, bz);
    });
    addGlowSprite(g, textures, 0, b.height - 2.9, bd / 2 + 1.0, 6.2, 0.55, '#ffd078');
    return g;
  }

  // ── ENTERABLE HOLLOW SIGNATURE INTERIORS (Café, Hearth, Post Office, Workshop) ──
  if (b.enterable) {
    const t = 0.42;
    const hw = b.width / 2;
    const hd = b.depth / 2;
    const h = b.height;
    const doorHalf = 1.05;

    const floor = new THREE.Mesh(new THREE.BoxGeometry(b.width - 0.1, 0.12, b.depth - 0.1), mats.woodFloorMat);
    floor.position.y = 0.04;
    floor.receiveShadow = true;
    g.add(floor);

    const addWall = (w: number, hh: number, d: number, x: number, y: number, z: number) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, hh, d), wallMat);
      m.position.set(x, y, z);
      m.receiveShadow = true;
      g.add(m);
    };

    const addSide = (side: 'east' | 'west' | 'north' | 'south') => {
      const isDoor = b.doorSide === side;
      if (side === 'east' || side === 'west') {
        const px = side === 'east' ? hw - t / 2 : -hw + t / 2;
        if (!isDoor) addWall(t, h, b.depth, px, h / 2, 0);
        else {
          const seg = (b.depth - doorHalf * 2) / 2;
          addWall(t, h, seg, px, h / 2, -doorHalf - seg / 2);
          addWall(t, h, seg, px, h / 2, doorHalf + seg / 2);
          addWall(t, h - 2.75, doorHalf * 2, px, 2.75 + (h - 2.75) / 2, 0);
          const frameTop = new THREE.Mesh(new THREE.BoxGeometry(t + 0.24, 0.28, doorHalf * 2 + 0.36), trimMat);
          frameTop.position.set(px, 2.75, 0);
          const w = createWreath(mats, 0.42);
          w.position.set(px + (side === 'east' ? 0.3 : -0.3), 3.38, 0);
          w.rotation.y = Math.PI / 2;
          g.add(frameTop, w);
          // Physical hinged Victorian double door mounted on real jamb pivots
          const doorGroup = new THREE.Group();
          doorGroup.position.set(px, 0, 0);
          doorGroup.rotation.y = side === 'east' ? Math.PI / 2 : -Math.PI / 2;
          const makeLeaf = (isLeft: boolean) => {
            const pivot = new THREE.Group();
            pivot.position.set(isLeft ? -doorHalf : doorHalf, 0, 0);
            const leafW = doorHalf - 0.02;
            const woodMat = new THREE.MeshStandardMaterial({ color: b.style === 'hearth' ? '#4a2b20' : '#58242a', roughness: 0.58 });
            const panel = new THREE.Mesh(new THREE.BoxGeometry(leafW, 2.66, 0.11), woodMat);
            panel.position.set(isLeft ? leafW / 2 : -leafW / 2, 1.33, 0);
            const pane = new THREE.Mesh(
              new THREE.PlaneGeometry(leafW * 0.62, 0.92),
              new THREE.MeshStandardMaterial({ color: '#ffe6bd', emissive: '#ffae44', emissiveIntensity: 0.55, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
            );
            pane.position.set(isLeft ? leafW / 2 : -leafW / 2, 1.78, 0.062);
            const paneBack = pane.clone();
            paneBack.position.z = -0.062;
            const handle = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), mats.brassMat);
            handle.position.set(isLeft ? leafW - 0.14 : -leafW + 0.14, 1.12, 0.085);
            const handleBack = handle.clone();
            handleBack.position.z = -0.085;
            pivot.add(panel, pane, paneBack, handle, handleBack);
            return pivot;
          };
          const left = makeLeaf(true);
          const right = makeLeaf(false);
          doorGroup.add(left, right);
          g.add(doorGroup);
          livingRefs.doorPivots.set(b.id, { left, right, baseYaw: doorGroup.rotation.y });
        }
      } else {
        const pz = side === 'south' ? hd - t / 2 : -hd + t / 2;
        if (!isDoor) addWall(b.width, h, t, 0, h / 2, pz);
        else {
          const seg = (b.width - doorHalf * 2) / 2;
          addWall(seg, h, t, -doorHalf - seg / 2, h / 2, pz);
          addWall(seg, h, t, doorHalf + seg / 2, h / 2, pz);
          addWall(doorHalf * 2, h - 2.75, t, 0, 2.75 + (h - 2.75) / 2, pz);
          const frameTop = new THREE.Mesh(new THREE.BoxGeometry(doorHalf * 2 + 0.36, 0.28, t + 0.24), trimMat);
          frameTop.position.set(0, 2.75, pz);
          const w = createWreath(mats, 0.42);
          w.position.set(0, 3.38, pz + (side === 'south' ? 0.3 : -0.3));
          g.add(frameTop, w);
          // Physical hinged Victorian double door mounted on real jamb pivots
          const doorGroup = new THREE.Group();
          doorGroup.position.set(0, 0, pz);
          doorGroup.rotation.y = side === 'south' ? 0 : Math.PI;
          const makeLeaf = (isLeft: boolean) => {
            const pivot = new THREE.Group();
            pivot.position.set(isLeft ? -doorHalf : doorHalf, 0, 0);
            const leafW = doorHalf - 0.02;
            const woodMat = new THREE.MeshStandardMaterial({ color: b.style === 'workshop' ? '#1f493c' : '#58242a', roughness: 0.58 });
            const panel = new THREE.Mesh(new THREE.BoxGeometry(leafW, 2.66, 0.11), woodMat);
            panel.position.set(isLeft ? leafW / 2 : -leafW / 2, 1.33, 0);
            const pane = new THREE.Mesh(
              new THREE.PlaneGeometry(leafW * 0.62, 0.92),
              new THREE.MeshStandardMaterial({ color: '#ffe6bd', emissive: '#ffae44', emissiveIntensity: 0.55, transparent: true, opacity: 0.72, side: THREE.DoubleSide })
            );
            pane.position.set(isLeft ? leafW / 2 : -leafW / 2, 1.78, 0.062);
            const paneBack = pane.clone();
            paneBack.position.z = -0.062;
            const handle = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), mats.brassMat);
            handle.position.set(isLeft ? leafW - 0.14 : -leafW + 0.14, 1.12, 0.085);
            const handleBack = handle.clone();
            handleBack.position.z = -0.085;
            pivot.add(panel, pane, paneBack, handle, handleBack);
            return pivot;
          };
          const left = makeLeaf(true);
          const right = makeLeaf(false);
          doorGroup.add(left, right);
          g.add(doorGroup);
          livingRefs.doorPivots.set(b.id, { left, right, baseYaw: doorGroup.rotation.y });
        }
      }
    };
    addSide('west');
    addSide('east');
    addSide('north');
    addSide('south');

    // Half-timbered corner posts & upper belt beam
    for (const cx of [-hw, hw]) {
      for (const cz of [-hd, hd]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.28, h, 0.28), trimMat);
        post.position.set(cx, h / 2, cz);
        g.add(post);
      }
    }
    const cornice = new THREE.Mesh(new THREE.BoxGeometry(b.width + 0.28, 0.24, b.depth + 0.28), trimMat);
    cornice.position.y = h;
    g.add(cornice);

    // True steep gabled snow-covered roof with dormers & matching plaster gable walls!
    const roofAlongX = b.depth >= b.width;
    const gableRoof = buildGableRoof(b.width, b.depth, b.roofHeight + 0.55, roofAlongX, mats, b.roofColor, b.wallColor, true);
    gableRoof.position.y = h + 0.08;
    g.add(gableRoof);

    // Warm interior ceiling chandelier + glowing ambient light aura
    const chand = new THREE.Mesh(
      new THREE.SphereGeometry(0.28, 10, 10),
      new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffaa38', emissiveIntensity: 2.5 })
    );
    chand.position.set(0, h - 0.65, 0);
    g.add(chand);
    addGlowSprite(g, textures, 0, h - 0.8, 0, 5.2, 0.36, '#ffbe62');

    // Warm glowing mullioned windows on ALL exterior sides of enterable landmarks!
    const addWin = (wx: number, wy: number, wz: number, ry: number) => {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(1.38, 1.65), mats.windowMat);
      w.position.set(wx, wy, wz);
      w.rotation.y = ry;
      const sill = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.14, 0.24), mats.snowRoofMat);
      sill.position.set(wx, wy - 0.85, wz);
      sill.rotation.y = ry;
      g.add(w, sill);
    };
    if (b.doorSide !== 'south') {
      addWin(-hw * 0.5, 1.85, hd + 0.05, 0);
      addWin(hw * 0.5, 1.85, hd + 0.05, 0);
    }
    if (b.doorSide !== 'north') {
      addWin(-hw * 0.5, 1.85, -hd - 0.05, Math.PI);
      addWin(hw * 0.5, 1.85, -hd - 0.05, Math.PI);
    }
    if (b.doorSide !== 'west') {
      addWin(-hw - 0.05, 1.85, -hd * 0.5, -Math.PI / 2);
      addWin(-hw - 0.05, 1.85, hd * 0.5, -Math.PI / 2);
    }
    if (b.doorSide === 'east') {
      for (const wz of [-hd * 0.56, hd * 0.56]) {
        addWin(hw + 0.05, 1.8, wz, Math.PI / 2);
        addGlowSprite(g, textures, hw + 0.45, 1.8, wz, 3.2, 0.42, '#ffbc5a');
      }
      if (b.awningColor) {
        const aw = new THREE.Mesh(
          new THREE.BoxGeometry(1.45, 0.14, b.depth - 0.6),
          new THREE.MeshStandardMaterial({ color: '#ffffff', map: textures.awningRed, roughness: 0.8 })
        );
        aw.position.set(hw + 0.68, 2.98, 0);
        aw.rotation.z = -0.34;
        const awSnow = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.12, b.depth - 0.7), mats.snowRoofMat);
        awSnow.position.set(hw + 0.62, 3.1, 0);
        awSnow.rotation.z = -0.34;
        g.add(aw, awSnow);
      }
    } else if (b.doorSide === 'south') {
      for (const wx of [-hw * 0.58, hw * 0.58]) {
        addWin(wx, 1.8, hd + 0.05, 0);
        addGlowSprite(g, textures, wx, 1.8, hd + 0.45, 3.2, 0.42, '#ffbc5a');
      }
    }

    // Specific signature interior furnishings (100% synced with colliders & SEAT_ANCHORS!)
    if (b.interiorId === 'cafe') {
      const counter = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.0, 4.8), mats.darkWoodMat);
      counter.position.set(-2.8, 0.5, 0);
      const glassCase = new THREE.Mesh(
        new THREE.BoxGeometry(0.75, 0.65, 2.0),
        new THREE.MeshStandardMaterial({ color: '#ffe6bd', transparent: true, opacity: 0.45, roughness: 0.1 })
      );
      glassCase.position.set(-2.6, 1.32, -0.5);
      for (let p = 0; p < 4; p++) {
        const cake = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.2, 10), new THREE.MeshStandardMaterial({ color: p % 2 === 0 ? '#7c2b2f' : '#e8d0ad', roughness: 0.6 }));
        cake.position.set(-2.6, 1.15, -1.1 + p * 0.42);
        g.add(cake);
      }
      const espresso = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.62, 0.8), mats.brassMat);
      espresso.position.set(-2.8, 1.32, 1.45);
      for (const tz of [-1.8, 1.8]) {
        const tTop = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.08, 14), mats.darkWoodMat);
        tTop.position.set(2.0, 0.78, tz);
        const tLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.24, 0.78, 10), mats.brassMat);
        tLeg.position.set(2.0, 0.39, tz);
        const candle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.16, 8), new THREE.MeshStandardMaterial({ color: '#fff3d4', emissive: '#e8a64c', emissiveIntensity: 2.0 }));
        candle.position.set(2.0, 0.9, tz);
        g.add(tTop, tLeg, candle);
      }
      g.add(counter, glassCase, espresso);
      // Living Barista NPC behind counter + served cup & steam!
      const barista = createCharacterRig(
        {
          name: 'Mina',
          skinTone: '#f2ccb0',
          hairStyle: 'bob',
          hairColor: '#543222',
          coatColor: '#183b32',
          trimColor: '#efe6d5',
          scarfColor: '#8c2836',
          hatStyle: 'beret',
          hatColor: '#681d2a',
          gloveColor: '#39251f',
          bootColor: '#2a1a15',
        },
        textures
      );
      barista.root.position.set(-3.75, 0, 0);
      barista.root.rotation.y = -Math.PI / 2;
      livingRefs.cafeBarista = barista;
      livingRefs.cafeServedCup.position.set(-2.35, 1.09, 0.7);
      livingRefs.cafeSteamSprite.position.set(-2.35, 1.28, 0.7);
      livingRefs.cafeSteamSprite.scale.set(0.32, 0.32, 1);
      g.add(barista.root, livingRefs.cafeServedCup, livingRefs.cafeSteamSprite);
      dressCafeInterior(g, b.width, b.depth, h, textures, mats);
    }

    if (b.interiorId === 'hearth') {
      const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 3.6), new THREE.MeshStandardMaterial({ color: '#ffffff', map: textures.hearthRug, roughness: 0.92 }));
      rug.rotation.x = -Math.PI / 2;
      rug.position.set(0, 0.12, 0.2);
      const fpBase = new THREE.Mesh(new THREE.BoxGeometry(3.4, 3.1, 1.2), mats.stoneMat);
      fpBase.position.set(0, 1.55, 2.7);
      const firebox = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.3, 0.75), new THREE.MeshStandardMaterial({ color: '#1b1412', roughness: 0.95 }));
      firebox.position.set(0, 0.72, 2.32);
      for (let f = 0; f < 3; f++) {
        const fl = new THREE.Mesh(
          new THREE.ConeGeometry(0.24 - f * 0.04, 0.75 + f * 0.1, 6),
          new THREE.MeshStandardMaterial({ color: f === 0 ? '#ffd26b' : '#e86a24', emissive: f === 0 ? '#ffab33' : '#d84514', emissiveIntensity: 2.6 })
        );
        fl.position.set((f - 1) * 0.36, 0.56, 2.15);
        fireFlames.push(fl);
        g.add(fl);
      }
      livingRefs.fireplaceLight = new THREE.PointLight('#ff8426', 38, 16, 1.45);
      livingRefs.fireplaceLight.position.set(0, 1.25, 1.85);
      g.add(livingRefs.fireplaceLight);
      // Hanging Christmas stockings across the stone mantel!
      ['#7c202e', '#183b32', '#c99d5a'].forEach((sc, i) => {
        const stock = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.42, 0.1), new THREE.MeshStandardMaterial({ color: sc, roughness: 0.88 }));
        stock.position.set(-0.7 + i * 0.7, 1.75, 2.08);
        const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.1, 0.11), mats.creamTrimMat);
        cuff.position.set(-0.7 + i * 0.7, 1.98, 2.08);
        g.add(stock, cuff);
      });
      // Cozy wooden bookshelf along the west wall
      const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.2, 2.0), mats.darkWoodMat);
      shelf.position.set(-3.3, 1.1, 1.2);
      g.add(shelf);
      ['#681d2a', '#183b32', '#c99d5a', '#263850', '#7f382f'].forEach((bc, i) => {
        const bk = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.32, 0.16), new THREE.MeshStandardMaterial({ color: bc, roughness: 0.8 }));
        bk.position.set(-3.16, 1.38, 0.55 + i * 0.28);
        g.add(bk);
      });
      const velvet = new THREE.MeshStandardMaterial({ color: '#6b1c2a', roughness: 0.86 });
      const sofa = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.65, 0.85), velvet);
      sofa.position.set(0, 0.42, -1.15);
      const sofaBack = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.9, 0.22), velvet);
      sofaBack.position.set(0, 0.72, -1.52);
      const sideSofa = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.65, 1.8), velvet);
      sideSofa.position.set(-1.95, 0.42, -0.3);
      const coffeeTable = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.42, 0.75), mats.darkWoodMat);
      coffeeTable.position.set(0, 0.24, 0.25);
      const radio = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.82, 0.45), mats.darkWoodMat);
      radio.position.set(-2.9, 0.41, -2.2);
      const horn = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.45, 12), mats.brassMat);
      horn.position.set(-2.9, 1.0, -2.2);
      horn.rotation.x = Math.PI * 0.35;
      const miniTree = new THREE.Mesh(createScallopedPineTierGeo(0.75, 2.2, 8), new THREE.MeshStandardMaterial({ color: '#183f33', roughness: 0.85 }));
      miniTree.position.set(2.7, 1.15, 1.4);
      const miniStar = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), new THREE.MeshStandardMaterial({ color: '#fff1bd', emissive: '#f5be4f', emissiveIntensity: 2.2 }));
      miniStar.position.set(2.7, 2.35, 1.4);
      g.add(rug, fpBase, firebox, sofa, sofaBack, sideSofa, coffeeTable, radio, horn, miniTree, miniStar);
      dressHearthInterior(g, b.width, b.depth, h, textures, mats);
    }

    if (b.interiorId === 'post') {
      const desk = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.95, 3.8), mats.darkWoodMat);
      desk.position.set(-2.0, 0.48, 0);
      const cubbies = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.4, 4.0), mats.darkWoodMat);
      cubbies.position.set(-2.9, 1.4, 0);
      for (let i = 0; i < 6; i++) {
        const letter = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.24), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#efe3cb' : '#7a222f', roughness: 0.8 }));
        letter.position.set(-1.95, 1.03, -1.2 + i * 0.45);
        g.add(letter);
      }
      g.add(desk, cubbies);
      dressPostOfficeInterior(g, b.width, b.depth, h, textures, mats);
    }

    if (b.interiorId === 'workshop') {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.92, 1.4), mats.darkWoodMat);
      bench.position.set(0, 0.46, -2.0);
      ['#681d2a', '#183b32', '#c99d5a', '#e8d8be'].forEach((col, i) => {
        const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.95, 10), new THREE.MeshStandardMaterial({ color: col, roughness: 0.5 }));
        roll.rotation.z = Math.PI / 2;
        roll.position.set(-1.9 + i * 1.15, 1.06, -2.0);
        g.add(roll);
      });
      g.add(bench);
      dressWorkshopInterior(g, b.width, b.depth, h, textures, mats);
    }

    // Ornate stone chimney + cap
    const chim = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.45, 0.85), mats.stoneMat);
    chim.position.set(-hw * 0.48, h + b.roofHeight * 0.65, -hd * 0.35);
    const chimCap = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.22, 1.05), mats.snowRoofMat);
    chimCap.position.set(-hw * 0.48, h + b.roofHeight * 0.65 + 1.28, -hd * 0.35);
    g.add(chim, chimCap);
    chimneyPositions.push(new THREE.Vector3(b.centerX - hw * 0.48, h + b.roofHeight * 0.65 + 1.4, b.centerZ - hd * 0.35));

    // ── English Castle-Inspired Manor Upgrades (The Hearth Castle Lodge & Royal Post Keep) ──
    if (b.id === 'the_hearth' || b.id === 'secret_post') {
      const isHearth = b.id === 'the_hearth';
      const turretCorners = isHearth
        ? [[hw + 0.15, -hd - 0.15], [hw + 0.15, hd + 0.15]]
        : [[hw + 0.15, -hd - 0.15]];
      for (const [tx, tz] of turretCorners) {
        const tR = 0.88;
        const tH = h + (isHearth ? 2.1 : 2.6);
        const tower = new THREE.Mesh(new THREE.CylinderGeometry(tR, tR * 1.08, tH, 10), mats.stoneMat);
        tower.position.set(tx, tH / 2, tz);
        tower.castShadow = true;
        const corbel = new THREE.Mesh(new THREE.CylinderGeometry(tR * 1.18, tR * 0.98, 0.35, 10), mats.creamTrimMat);
        corbel.position.set(tx, tH - 0.15, tz);
        // Battlement merlons circling turret crown
        for (let mi = 0; mi < 8; mi++) {
          const ma = (mi / 8) * Math.PI * 2;
          const merlon = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.24), mats.stoneMat);
          merlon.position.set(tx + Math.cos(ma) * (tR + 0.04), tH + 0.18, tz + Math.sin(ma) * (tR + 0.04));
          merlon.rotation.y = -ma + Math.PI / 2;
          g.add(merlon);
        }
        const spire = new THREE.Mesh(new THREE.ConeGeometry(tR * 1.24, 2.55, 10), mats.roofSlateMat);
        spire.position.set(tx, tH + 1.55, tz);
        const spireSnow = new THREE.Mesh(new THREE.ConeGeometry(tR * 1.02, 1.35, 10), mats.snowRoofMat);
        spireSnow.position.set(tx, tH + 2.25, tz);
        const finial = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), mats.brassMat);
        finial.position.set(tx, tH + 2.95, tz);
        // Glowing arched arrow-slit lantern window on turret front
        const slit = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.98), mats.windowArchedMat);
        slit.position.set(tx + tR + 0.04, h * 0.78, tz);
        slit.rotation.y = Math.PI / 2;
        g.add(tower, corbel, spire, spireSnow, finial, slit);
      }
      // Stone parapet crenellations crowning the east facade
      for (let cz = -hd + 0.4; cz <= hd - 0.4; cz += 0.92) {
        const m = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.42, 0.48), mats.stoneMat);
        m.position.set(hw + 0.02, h + 0.34, cz);
        g.add(m);
      }
      // Pointed stone entryway arch flanking the front door
      const archRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.16, 8, 16, Math.PI), mats.stoneMat);
      archRing.rotation.y = Math.PI / 2;
      archRing.position.set(hw + 0.14, 2.55, 0);
      const archSnow = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 2.65), mats.snowRoofMat);
      archSnow.position.set(hw + 0.14, 3.05, 0);
      // Tall secondary manor chimney stack
      const chim2 = new THREE.Mesh(new THREE.BoxGeometry(0.62, 3.1, 0.62), mats.stoneMat);
      chim2.position.set(hw * 0.48, h + b.roofHeight * 0.75, -hd * 0.42);
      const chimPot = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.42, 8), mats.brickMat);
      chimPot.position.set(hw * 0.48, h + b.roofHeight * 0.75 + 1.72, -hd * 0.42);
      g.add(archRing, archSnow, chim2, chimPot);
    }
    return g;
  }

  // ── SOLID VICTORIAN ALPINE TOWNHOUSES & CENTRAL STATION ──
  const body = new THREE.Mesh(new THREE.BoxGeometry(b.width, b.height, b.depth), wallMat);
  body.position.y = b.height / 2;
  body.castShadow = true;
  body.receiveShadow = true;
  g.add(body);

  // Dressed stone foundation plinth + belt course
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(b.width + 0.3, 0.95, b.depth + 0.3), mats.stoneMat);
  plinth.position.y = 0.475;
  g.add(plinth);
  if (b.height >= 5.0) {
    const belt = new THREE.Mesh(new THREE.BoxGeometry(b.width + 0.22, 0.2, b.depth + 0.22), trimMat);
    belt.position.y = 2.65;
    g.add(belt);
  }

  // True steep gabled roof with thick overhanging snow blanket, matching walls & dormers!
  const roofAlongX = b.depth > b.width;
  const gableRoof = buildGableRoof(b.width, b.depth, b.roofHeight + 0.45, roofAlongX, mats, b.roofColor, b.wallColor, b.width >= 5.4);
  gableRoof.position.y = b.height;
  g.add(gableRoof);

  // Storefront striped awning for Alpine shops
  if (b.awningColor) {
    const isGreen = b.awningColor === '#183b32';
    const aw = new THREE.Mesh(
      new THREE.BoxGeometry(b.width - 0.8, 0.14, 1.15),
      new THREE.MeshStandardMaterial({ color: '#ffffff', map: isGreen ? textures.awningGreen : textures.awningRed, roughness: 0.8 })
    );
    aw.position.set(0, 2.55, b.depth / 2 + 0.48);
    aw.rotation.x = 0.34;
    const awSnow = new THREE.Mesh(new THREE.BoxGeometry(b.width - 0.95, 0.1, 0.95), mats.snowRoofMat);
    awSnow.position.set(0, 2.66, b.depth / 2 + 0.42);
    awSnow.rotation.x = 0.34;
    g.add(aw, awSnow);
  }

  // Warm glowing mullioned windows with snow sills & subtle golden halos across all 4 walls
  const stories = Math.max(1, Math.floor(b.height / 2.2));
  for (let s = 0; s < stories; s++) {
    const wy = 1.55 + s * 2.05;
    if (wy > b.height - 0.72) continue;
    const winMat = s === stories - 1 && b.style === 'victorian' ? mats.windowArchedMat : mats.windowMat;
    for (const wx of [-b.width * 0.25, b.width * 0.25]) {
      const wf = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.32), winMat);
      wf.position.set(wx, wy, b.depth / 2 + 0.045);
      const sill = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.14, 0.24), mats.snowRoofMat);
      sill.position.set(wx, wy - 0.68, b.depth / 2 + 0.1);
      const wb = wf.clone();
      wb.position.z = -b.depth / 2 - 0.045;
      wb.rotation.y = Math.PI;
      g.add(wf, sill, wb);
      if (s === 0 && wx < 0) addGlowSprite(g, textures, wx, wy, b.depth / 2 + 0.42, 2.2, 0.2, '#ffbc5a');
    }
    for (const wz of [-b.depth * 0.24, b.depth * 0.24]) {
      const wl = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 1.32), winMat);
      wl.position.set(-b.width / 2 - 0.045, wy, wz);
      wl.rotation.y = -Math.PI / 2;
      const wr = wl.clone();
      wr.position.x = b.width / 2 + 0.045;
      wr.rotation.y = Math.PI / 2;
      g.add(wl, wr);
    }
  }

  // Style-specific architectural identity so NO two building types read as cloned boxes!
  if (b.style === 'victorian') {
    // Projecting front bay window with copper/snow hip cap
    const bay = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 2.45, 6), wallMat);
    bay.position.set(0, 1.45, b.depth / 2 + 0.35);
    bay.rotation.y = Math.PI / 6;
    const bayWin = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 1.25), mats.windowArchedMat);
    bayWin.position.set(0, 1.5, b.depth / 2 + 1.28);
    const bayRoof = new THREE.Mesh(new THREE.ConeGeometry(1.22, 0.72, 6), mats.roofSlateMat);
    bayRoof.position.set(0, 3.02, b.depth / 2 + 0.35);
    bayRoof.rotation.y = Math.PI / 6;
    const baySnow = new THREE.Mesh(new THREE.ConeGeometry(1.12, 0.45, 6), mats.snowRoofMat);
    baySnow.position.set(0, 3.22, b.depth / 2 + 0.35);
    baySnow.rotation.y = Math.PI / 6;
    g.add(bay, bayWin, bayRoof, baySnow);
  } else if (b.style === 'timber') {
    // Classic English Tudor half-timber framing: cross-beams & diagonal braces across front facade
    const beamMat = new THREE.MeshStandardMaterial({ color: '#3b2419', roughness: 0.8 });
    for (const bx of [-b.width * 0.34, 0, b.width * 0.34]) {
      const vb = new THREE.Mesh(new THREE.BoxGeometry(0.18, b.height - 0.8, 0.16), beamMat);
      vb.position.set(bx, b.height * 0.5 + 0.25, b.depth / 2 + 0.06);
      g.add(vb);
    }
    const jetty = new THREE.Mesh(new THREE.BoxGeometry(b.width + 0.36, 0.26, b.depth + 0.36), beamMat);
    jetty.position.y = 2.75;
    g.add(jetty);
    for (const s of [-1, 1]) {
      const diag = new THREE.Mesh(new THREE.BoxGeometry(0.13, 1.85, 0.15), beamMat);
      diag.position.set(s * b.width * 0.22, 3.7, b.depth / 2 + 0.06);
      diag.rotation.z = s * 0.52;
      g.add(diag);
    }
  } else if (b.style === 'chalet') {
    // Alpine wooden upper balcony railing with snow cap + painted cottage window shutters
    const balcFloor = new THREE.Mesh(new THREE.BoxGeometry(b.width * 0.72, 0.18, 0.85), mats.darkWoodMat);
    balcFloor.position.set(0, 2.78, b.depth / 2 + 0.42);
    const balcRail = new THREE.Mesh(new THREE.BoxGeometry(b.width * 0.72, 0.14, 0.12), mats.darkWoodMat);
    balcRail.position.set(0, 3.45, b.depth / 2 + 0.8);
    const balcSnow = new THREE.Mesh(new THREE.BoxGeometry(b.width * 0.74, 0.08, 0.22), mats.snowRoofMat);
    balcSnow.position.set(0, 3.55, b.depth / 2 + 0.78);
    g.add(balcFloor, balcRail, balcSnow);
    for (let bi = -2; bi <= 2; bi++) {
      const bal = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.62, 0.08), mats.darkWoodMat);
      bal.position.set(bi * 0.72, 3.12, b.depth / 2 + 0.78);
      g.add(bal);
    }
    const shutterMat = new THREE.MeshStandardMaterial({ color: '#183b32', roughness: 0.75 });
    for (const wx of [-b.width * 0.25, b.width * 0.25]) {
      for (const s of [-1, 1]) {
        const sh = new THREE.Mesh(new THREE.BoxGeometry(0.24, 1.32, 0.08), shutterMat);
        sh.position.set(wx + s * 0.62, 1.55, b.depth / 2 + 0.07);
        g.add(sh);
      }
    }
  } else if (b.style === 'shop') {
    // Hanging wrought-iron blade sign + warm window display box shelf
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.07, 0.07), mats.ironMat);
    bracket.position.set(b.width / 2 + 0.42, 3.15, b.depth * 0.28);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.56, 0.08), new THREE.MeshStandardMaterial({ color: b.awningColor || '#681d2a', roughness: 0.55 }));
    blade.position.set(b.width / 2 + 0.54, 2.75, b.depth * 0.28);
    const boxShelf = new THREE.Mesh(new THREE.BoxGeometry(b.width - 1.1, 0.16, 0.45), mats.darkWoodMat);
    boxShelf.position.set(0, 0.92, b.depth / 2 + 0.22);
    g.add(bracket, blade, boxShelf);
  } else if (b.style === 'station') {
    // GRAND ARCHITECTURAL LANDMARK: Central Station clock gable, fascia sign & iron-column platform canopy!
    const pediment = new THREE.Mesh(new THREE.BoxGeometry(3.2, 2.6, 0.75), mats.brickMat);
    pediment.position.set(0, b.height + 1.1, b.depth / 2 + 0.2);
    const pedCap = new THREE.Mesh(new THREE.ConeGeometry(2.35, 1.35, 4), mats.roofSlateMat);
    pedCap.rotation.y = Math.PI / 4;
    pedCap.position.set(0, b.height + 2.95, b.depth / 2 + 0.2);
    const clockRim = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.1, 10, 24), mats.brassMat);
    clockRim.position.set(0, b.height + 1.25, b.depth / 2 + 0.6);
    const clockFace = new THREE.Mesh(
      new THREE.CircleGeometry(0.82, 24),
      new THREE.MeshStandardMaterial({ color: '#ffffff', map: textures.clockFace, emissive: '#f5be4f', emissiveIntensity: 0.7 })
    );
    clockFace.position.set(0, b.height + 1.25, b.depth / 2 + 0.62);
    g.add(pediment, pedCap, clockRim, clockFace);

    // Dual-sided painted CENTRAL STATION fascia sign
    const signCanvas = document.createElement('canvas');
    signCanvas.width = 640;
    signCanvas.height = 112;
    const sctx = signCanvas.getContext('2d')!;
    sctx.fillStyle = '#183b32';
    sctx.fillRect(0, 0, 640, 112);
    sctx.strokeStyle = '#d4a359';
    sctx.lineWidth = 8;
    sctx.strokeRect(8, 8, 624, 96);
    sctx.fillStyle = '#fbf3e0';
    sctx.font = 'bold 42px Georgia, serif';
    sctx.textAlign = 'center';
    sctx.textBaseline = 'middle';
    sctx.fillText('CENTRAL STATION', 320, 58);
    const stTex = new THREE.CanvasTexture(signCanvas);
    stTex.colorSpace = THREE.SRGBColorSpace;
    const stSign = new THREE.Mesh(
      new THREE.BoxGeometry(b.width * 0.78, 0.68, 0.14),
      [
        mats.darkWoodMat, mats.darkWoodMat, mats.darkWoodMat, mats.darkWoodMat,
        new THREE.MeshStandardMaterial({ map: stTex, roughness: 0.45 }),
        new THREE.MeshStandardMaterial({ map: stTex, roughness: 0.45 }),
      ]
    );
    stSign.position.set(0, 3.35, b.depth / 2 + 0.25);
    g.add(stSign);

    // Covered Victorian cast-iron canopy along the front concourse
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(b.width + 0.8, 0.18, 2.2), mats.ironMat);
    canopy.position.set(0, 2.95, b.depth / 2 + 1.05);
    const canSnow = new THREE.Mesh(new THREE.BoxGeometry(b.width + 0.6, 0.1, 2.0), mats.snowRoofMat);
    canSnow.position.set(0, 3.07, b.depth / 2 + 1.05);
    g.add(canopy, canSnow);
    for (const px of [-b.width * 0.44, 0, b.width * 0.44]) {
      const col = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.95, 8), mats.ironMat);
      col.position.set(px, 1.48, b.depth / 2 + 1.95);
      g.add(col);
    }
    // Arched grand station entrance doorway
    const doorArch = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.35, 0.24), new THREE.MeshStandardMaterial({ color: '#58242a', roughness: 0.5 }));
    doorArch.position.set(0, 1.18, b.depth / 2 + 0.1);
    const transom = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.68), mats.windowArchedMat);
    transom.position.set(0, 2.15, b.depth / 2 + 0.23);
    g.add(doorArch, transom);
  }

  // Half-timbering corner posts
  for (const cx of [-b.width / 2, b.width / 2]) {
    for (const cz of [-b.depth / 2, b.depth / 2]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.26, b.height, 0.26), trimMat);
      post.position.set(cx, b.height / 2, cz);
      g.add(post);
    }
  }

  // Ornate stone chimney + snow cap
  const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.15, 0.75), mats.stoneMat);
  chimney.position.set(b.width * 0.24, b.height + b.roofHeight * 0.56, -b.depth * 0.15);
  const chimCap = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.2, 0.95), mats.snowRoofMat);
  chimCap.position.set(b.width * 0.24, b.height + b.roofHeight * 0.56 + 1.12, -b.depth * 0.15);
  g.add(chimney, chimCap);
  chimneyPositions.push(new THREE.Vector3(b.centerX + b.width * 0.24, b.height + b.roofHeight * 0.56 + 1.25, b.centerZ - b.depth * 0.15));

  // ── English Castle-Inspired Manor Silhouettes (Lantern Inn & Tinsel Gatehouse!) ──
  if (b.id === 'house_e1' || b.id === 'house_nw1') {
    const hw = b.width / 2;
    const hd = b.depth / 2;
    const corners = b.id === 'house_e1'
      ? [[-hw, hd], [hw, hd]]
      : [[-hw, hd], [hw, hd], [-hw, -hd]];
    for (const [tx, tz] of corners) {
      const tR = 0.78;
      const tH = b.height + 1.9;
      const tur = new THREE.Mesh(new THREE.CylinderGeometry(tR, tR * 1.06, tH, 8), mats.stoneMat);
      tur.position.set(tx, tH / 2, tz);
      tur.castShadow = true;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(tR * 1.2, tR * 0.98, 0.3, 8), mats.creamTrimMat);
      collar.position.set(tx, tH - 0.12, tz);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(tR * 1.28, 2.65, 8), mats.roofSlateMat);
      cone.position.set(tx, tH + 1.48, tz);
      const snowC = new THREE.Mesh(new THREE.ConeGeometry(tR * 1.05, 1.38, 8), mats.snowRoofMat);
      snowC.position.set(tx, tH + 2.22, tz);
      const fin = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), mats.brassMat);
      fin.position.set(tx, tH + 2.95, tz);
      g.add(tur, collar, cone, snowC, fin);
    }
    // Front stone battlements & wrought-iron Juliette balcony
    for (let mx = -hw + 0.6; mx <= hw - 0.6; mx += 0.85) {
      const mer = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.4, 0.28), mats.stoneMat);
      mer.position.set(mx, b.height + 0.25, hd + 0.04);
      g.add(mer);
    }
    const balcDeck = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.16, 0.62), mats.stoneMat);
    balcDeck.position.set(0, 2.85, hd + 0.32);
    const balcRail = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 0.06), mats.ironMat);
    balcRail.position.set(0, 3.45, hd + 0.58);
    g.add(balcDeck, balcRail);
    for (let bi = -3; bi <= 3; bi++) {
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.58, 0.05), mats.ironMat);
      bar.position.set(bi * 0.3, 3.16, hd + 0.58);
      g.add(bar);
    }
    // Arched stone entry hood + tall twin chimney pots
    const portal = new THREE.Mesh(new THREE.TorusGeometry(0.95, 0.15, 8, 16, Math.PI), mats.stoneMat);
    portal.position.set(0, 1.5, hd + 0.16);
    g.add(portal);
    for (const px of [-0.18, 0.18]) {
      const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.15, 0.48, 8), mats.brickMat);
      pot.position.set(b.width * 0.24 + px, b.height + b.roofHeight * 0.56 + 1.44, -b.depth * 0.15);
      g.add(pot);
    }
  }

  return g;
}
