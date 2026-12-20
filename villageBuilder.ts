import * as THREE from 'three';
import {
  BUILDINGS,
  COLLECTIBLES,
  POND_CENTER,
  TRAIN_WAYPOINTS,
  VILLAGE_RADIUS,
} from '../worldData';
import { BuildingDef } from '../types';
import { TextureBundle } from '../textures';
import { getTrainSplinePosition } from '../physics';
import { createElfNPC } from './avatarBuilder';

export interface VillageSceneHandles {
  root: THREE.Group;
  trainGroup: THREE.Group;
  carriageRideAnchor: THREE.Object3D;
  sleighGroup: THREE.Group;
  treeLights: THREE.Mesh[];
  fireFlames: THREE.Mesh[];
  collectibleMeshes: Map<string, THREE.Group>;
  smokePuffs: THREE.Sprite[];
  chimneyPositions: THREE.Vector3[];
  updateAnimations: (time: number, trainT: number) => void;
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
    const g = buildBuildingMesh(b, textures, mats, fireFlames, chimneyPositions);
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
  root.add(workshopElf1, workshopElf2);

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

    // Mini glowing baked goods / wreaths / gift parcels stacked on counter
    const goodsColors = ['#d99b43', '#8c202e', '#244d3e', '#efe0c2', '#b35c2a'];
    for (let k = 0; k < 5; k++) {
      const box = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28 + (k % 2) * 0.12, 0.36), new THREE.MeshStandardMaterial({ color: goodsColors[k], roughness: 0.65 }));
      box.position.set(-0.92 + k * 0.46, 1.28, (k % 2) * 0.14);
      stall.add(box);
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

  const makeCarriage = (zOffset: number) => {
    const car = new THREE.Group();
    car.position.z = zOffset;
    const floor = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.36, 3.9), trainDark);
    floor.position.y = 0.52;
    const lowerWall = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.82, 3.9), trainRed);
    lowerWall.position.y = 1.06;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.08, 3.94), mats.brassMat);
    stripe.position.y = 1.38;
    const roof = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.24, 4.1), trainDark);
    roof.position.y = 2.55;
    const clerestory = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.2, 3.5), trainRed);
    clerestory.position.y = 2.74;
    const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.14, 3.9), mats.snowRoofMat);
    roofSnow.position.y = 2.76;
    // Warmly glowing exterior window strips (keep interior riding view crisp!)
    for (const sx of [-0.96, 0.96]) {
      for (const pz of [-1.25, 0, 1.25]) {
        const pillar = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.12, 0.22), mats.brassMat);
        pillar.position.set(sx, 1.94, pz);
        car.add(pillar);
      }
      const glowBand = new THREE.Mesh(
        new THREE.PlaneGeometry(3.4, 0.92),
        new THREE.MeshBasicMaterial({ color: '#ffca6b', transparent: true, opacity: 0.42, side: THREE.DoubleSide })
      );
      glowBand.position.set(sx, 1.94, 0);
      glowBand.rotation.y = Math.PI / 2;
      car.add(glowBand);
    }
    const benchL = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.45, 2.8), new THREE.MeshStandardMaterial({ color: '#5c1724', roughness: 0.8 }));
    benchL.position.set(-0.62, 0.9, 0);
    const benchR = benchL.clone();
    benchR.position.x = 0.62;
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 8), new THREE.MeshStandardMaterial({ color: '#ffe5a3', emissive: '#ffaa38', emissiveIntensity: 2.2 }));
    lamp.position.set(0, 2.28, 0);
    car.add(floor, lowerWall, stripe, roof, clerestory, roofSnow, benchL, benchR, lamp);
    addGlowSprite(car, textures, 0, 1.85, 0, 4.4, 0.35, '#ffbe62');
    return car;
  };
  trainGroup.add(makeCarriage(4.85), makeCarriage(9.2));

  // Camera ride anchor right inside Passenger Carriage 1 looking out panoramic window!
  const carriageRideAnchor = new THREE.Object3D();
  carriageRideAnchor.position.set(-0.35, 1.72, 4.85);
  trainGroup.add(carriageRideAnchor);
  root.add(trainGroup);

  // 10. Jagged Sculpted Alpine Mountain Ridge framing the rear arc!
  root.add(buildAlpineMountains());

  // 11. Dense 5-Tier Snow-Covered Evergreen Pine Groves (InstancedMesh!)
  const treeCoords: Array<[number, number, number]> = [];
  for (let i = 0; i < 74; i++) {
    const angle = (i / 74) * Math.PI * 2 + (i % 3) * 0.07;
    const dist = 25.5 + ((i * 7) % 10);
    const tx = Math.cos(angle) * dist;
    const tz = Math.sin(angle) * dist;
    if (tz > 18.5 && Math.abs(tx) < 10.5) continue;
    if (Math.hypot(tx - 22.5, tz + 9) < 6.8) continue;
    if (Math.hypot(tx - POND_CENTER.x, tz - POND_CENTER.z) < 9.2) continue;
    treeCoords.push([tx, tz, 0.8 + ((i * 13) % 10) * 0.08]);
  }
  const extraTrees: Array<[number, number, number]> = [
    [-23, 2, 1.15], [-25, -4, 1.28], [-26, 9, 1.18], [-24, 14, 1.05], [-16, 20.5, 0.98],
    [-8, 22, 0.92], [4, 21.5, 0.86], [16, 22.5, 1.05], [22, 12.2, 0.95], [8, -22, 1.18],
    [-5, -23, 1.24], [-18, -12, 0.9], [15, -13, 0.88], [-21.5, 22, 1.1], [27, 2, 1.05],
    [-3.5, 16.5, 0.78], [2.2, 17.6, 0.84], [-14.2, 22.5, 1.02],
  ];
  treeCoords.push(...extraTrees);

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
    addGlowSprite(lamp, textures, 0, 3.55, 0, 4.4, 0.62, '#ffbe58');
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
    lamp.add(pool);
    root.add(lamp);
  }

  // Wooden village direction signpost (matching Panel 6!)
  const sign = new THREE.Group();
  sign.position.set(2.8, 0, 8.8);
  const sPost = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 2.4, 8), mats.darkWoodMat);
  sPost.position.y = 1.2;
  const board1 = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.26, 0.08), mats.creamTrimMat);
  board1.position.set(0.42, 2.0, 0);
  board1.rotation.y = 0.25;
  const board2 = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.26, 0.08), mats.creamTrimMat);
  board2.position.set(-0.36, 1.65, 0);
  board2.rotation.y = -0.35;
  sign.add(sPost, board1, board2);
  root.add(sign);

  // Cute plump snowmen with burgundy scarves, top hats, carrot noses & twig arms
  const makeSnowman = (x: number, z: number, ry: number) => {
    const sm = new THREE.Group();
    sm.position.set(x, 0, z);
    sm.rotation.y = ry;
    const b1 = new THREE.Mesh(new THREE.SphereGeometry(0.52, 14, 12), mats.snowRoofMat);
    b1.position.y = 0.45;
    const b2 = new THREE.Mesh(new THREE.SphereGeometry(0.37, 14, 12), mats.snowRoofMat);
    b2.position.y = 1.12;
    const b3 = new THREE.Mesh(new THREE.SphereGeometry(0.25, 14, 12), mats.snowRoofMat);
    b3.position.y = 1.58;
    const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.06, 8, 14), mats.berryRedMat);
    scarf.rotation.x = Math.PI / 2;
    scarf.position.y = 1.38;
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.24, 8), new THREE.MeshStandardMaterial({ color: '#df6c20', roughness: 0.7 }));
    nose.rotation.x = -Math.PI / 2;
    nose.position.set(0, 1.58, -0.3);
    const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.04, 12), mats.ironMat);
    brim.position.y = 1.79;
    const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.2, 0.3, 12), mats.ironMat);
    hat.position.y = 1.94;
    for (const s of [-1, 1]) {
      const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.032, 0.58, 6), mats.darkWoodMat);
      arm.position.set(s * 0.48, 1.16, 0);
      arm.rotation.z = s * 1.15;
      sm.add(arm);
    }
    sm.add(b1, b2, b3, scarf, nose, brim, hat);
    return sm;
  };
  root.add(makeSnowman(-4.2, 10.6, 0.4), makeSnowman(4.2, 11.4, -0.5), makeSnowman(15.2, 8.8, -1.0));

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

  // 15. Santa's Flying Sleigh gliding across the starlit sky above Evermore!
  const sleighGroup = new THREE.Group();
  const sleighBody = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.85, 2.4), new THREE.MeshStandardMaterial({ color: '#7c1c29', roughness: 0.45 }));
  for (const rx of [-0.65, 0.65]) {
    const run = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, 3.0), mats.brassMat);
    run.position.set(rx, -0.55, 0);
    sleighGroup.add(run);
  }
  const reindeerMat = new THREE.MeshStandardMaterial({ color: '#6e4932', roughness: 0.85 });
  for (let i = 0; i < 4; i++) {
    const pairZ = -2.4 - i * 1.45;
    for (const rx of [-0.48, 0.48]) {
      const deer = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.36, 0.82), reindeerMat);
      deer.position.set(rx, -0.1, pairZ);
      const antlers = new THREE.Mesh(new THREE.SphereGeometry(0.12, 6, 6), new THREE.MeshStandardMaterial({ color: '#ffefc2', emissive: '#e8a64c', emissiveIntensity: i === 3 ? 2.5 : 0.4 }));
      antlers.position.set(0, 0.25, -0.35);
      deer.add(antlers);
      sleighGroup.add(deer);
    }
  }
  sleighGroup.add(sleighBody);
  addGlowSprite(sleighGroup, textures, 0, 0, 0, 6.0, 0.7, '#ffd278');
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

  // Per-frame lightweight animation updater
  const updateAnimations = (time: number, trainT: number) => {
    for (let i = 0; i < treeLights.length; i++) {
      const m = treeLights[i].material as THREE.MeshStandardMaterial;
      m.emissiveIntensity = 1.9 + Math.sin(time * 2.5 + i * 0.9) * 0.65;
    }

    for (let i = 0; i < fireFlames.length; i++) {
      const f = fireFlames[i];
      const pulse = 0.85 + Math.sin(time * 9.5 + i * 2.1) * 0.22;
      f.scale.set(0.95 + Math.sin(time * 7 + i) * 0.1, pulse, 1);
    }

    const tr = getTrainSplinePosition(TRAIN_WAYPOINTS, trainT);
    trainGroup.position.set(tr.pos.x, tr.pos.y, tr.pos.z);
    trainGroup.rotation.set(tr.pitch, tr.yaw, 0);

    // Gentle billowing pulse on locomotive steam plume
    trainSteamPuffs.forEach((sp, i) => {
      const drift = Math.sin(time * 3.0 + i * 0.9) * 0.18;
      sp.position.x = drift;
      sp.position.y = 3.6 + i * 0.52 + Math.cos(time * 2.4 + i) * 0.12;
    });

    const sa = time * 0.11;
    sleighGroup.position.set(Math.sin(sa) * 28, 22 + Math.sin(sa * 2) * 2.5, Math.cos(sa) * 18 - 6);
    sleighGroup.rotation.y = Math.atan2(Math.cos(sa) * 28, -Math.sin(sa) * 18) + Math.PI;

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

  return {
    root,
    trainGroup,
    carriageRideAnchor,
    sleighGroup,
    treeLights,
    fireFlames,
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
  chimneyPositions: THREE.Vector3[]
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
    }

    // Ornate stone chimney + cap
    const chim = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.45, 0.85), mats.stoneMat);
    chim.position.set(-hw * 0.48, h + b.roofHeight * 0.65, -hd * 0.35);
    const chimCap = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.22, 1.05), mats.snowRoofMat);
    chimCap.position.set(-hw * 0.48, h + b.roofHeight * 0.65 + 1.28, -hd * 0.35);
    g.add(chim, chimCap);
    chimneyPositions.push(new THREE.Vector3(b.centerX - hw * 0.48, h + b.roofHeight * 0.65 + 1.4, b.centerZ - hd * 0.35));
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
      if (s === 0 && wx < 0) addGlowSprite(g, textures, wx, wy, b.depth / 2 + 0.42, 2.6, 0.34, '#ffbc5a');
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

  return g;
}
