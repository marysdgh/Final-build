import * as THREE from 'three';
import { TextureBundle } from '../textures';

export interface DressingMats {
  snowRoofMat: THREE.MeshStandardMaterial;
  stoneMat: THREE.MeshStandardMaterial;
  darkWoodMat: THREE.MeshStandardMaterial;
  creamTrimMat: THREE.MeshStandardMaterial;
  brassMat: THREE.MeshStandardMaterial;
  ironMat: THREE.MeshStandardMaterial;
  wreathMat: THREE.MeshStandardMaterial;
  berryRedMat: THREE.MeshStandardMaterial;
}

function addGlow(
  parent: THREE.Object3D,
  textures: TextureBundle,
  x: number,
  y: number,
  z: number,
  scale: number,
  opacity = 0.45,
  color = '#ffbe62'
) {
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

function makePendantLamp(textures: TextureBundle, mats: DressingMats, chainLen = 0.72, shadeColor = '#d4a459'): THREE.Group {
  const pg = new THREE.Group();
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 0.06, 10), mats.brassMat);
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, chainLen, 6), mats.ironMat);
  chain.position.y = -chainLen / 2;
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.28, 0.22, 14, 1, true),
    new THREE.MeshStandardMaterial({ color: shadeColor, metalness: 0.72, roughness: 0.28, side: THREE.DoubleSide })
  );
  shade.position.y = -chainLen - 0.06;
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 8, 8),
    new THREE.MeshStandardMaterial({ color: '#fff6cf', emissive: '#ffba52', emissiveIntensity: 2.8 })
  );
  bulb.position.y = -chainLen - 0.12;
  pg.add(canopy, chain, shade, bulb);
  addGlow(pg, textures, 0, -chainLen - 0.14, 0, 2.2, 0.42, '#ffc66d');
  return pg;
}

function makeCandleStick(textures: TextureBundle, mats: DressingMats, height = 0.22, color = '#fff1d0'): THREE.Group {
  const cg = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.035, 10), mats.brassMat);
  base.position.y = 0.017;
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.028, 0.09, 8), mats.brassMat);
  stem.position.y = 0.065;
  const wax = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, height, 10), new THREE.MeshStandardMaterial({ color, roughness: 0.55 }));
  wax.position.y = 0.11 + height / 2;
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.022, 0.065, 6),
    new THREE.MeshStandardMaterial({ color: '#fff4be', emissive: '#ff9d2e', emissiveIntensity: 3.2 })
  );
  flame.position.y = 0.11 + height + 0.032;
  cg.add(base, stem, wax, flame);
  addGlow(cg, textures, 0, 0.11 + height + 0.035, 0, 0.62, 0.42, '#ffbc58');
  return cg;
}

function makeCurtainPair(width: number, height: number, color: string, mats: DressingMats): THREE.Group {
  const cg = new THREE.Group();
  const drapeMat = new THREE.MeshStandardMaterial({ color, roughness: 0.88 });
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, width + 0.56, 8), mats.brassMat);
  rod.rotation.z = Math.PI / 2;
  rod.position.y = height / 2 + 0.12;
  cg.add(rod);
  for (const s of [-1, 1]) {
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), mats.brassMat);
    finial.position.set(s * (width / 2 + 0.3), height / 2 + 0.12, 0);
    const panel = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, height, 8), drapeMat);
    panel.scale.set(1.15, 1, 0.42);
    panel.position.set(s * (width / 2 + 0.14), 0.04, 0.03);
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 6, 12), mats.brassMat);
    tie.rotation.x = Math.PI / 2;
    tie.position.set(s * (width / 2 + 0.14), -height * 0.18, 0.04);
    cg.add(finial, panel, tie);
  }
  return cg;
}

function addPlasterShellAndCeiling(
  g: THREE.Group,
  width: number,
  depth: number,
  height: number,
  doorSide: 'east' | 'west' | 'north' | 'south',
  wallTint: string,
  ceilingTint: string,
  baseboardColor: string,
  textures: TextureBundle
) {
  const hw = width / 2 - 0.49;
  const hd = depth / 2 - 0.49;
  const wallMat = new THREE.MeshStandardMaterial({
    color: wallTint,
    map: textures.plasterCream,
    bumpMap: textures.plasterBump,
    bumpScale: 0.025,
    roughness: 0.88,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const ceilMat = new THREE.MeshStandardMaterial({
    color: ceilingTint,
    map: textures.plasterCream,
    roughness: 0.94,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const baseMat = new THREE.MeshStandardMaterial({ color: baseboardColor, roughness: 0.65 });
  const doorHalf = 1.12;

  // Enclosed textured plaster ceiling
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.92, depth - 0.92), ceilMat);
  ceil.rotation.x = Math.PI / 2;
  ceil.position.y = height - 0.14;
  g.add(ceil);

  const addWall = (w: number, h: number, x: number, y: number, z: number, ry: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), wallMat);
    m.position.set(x, y, z);
    m.rotation.y = ry;
    g.add(m);
  };
  const addBase = (w: number, d: number, x: number, z: number) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, 0.14, d), baseMat);
    b.position.set(x, 0.15, z);
    g.add(b);
  };

  if (doorSide !== 'west') {
    addWall(depth - 0.8, height - 0.14, -hw, height / 2, 0, Math.PI / 2);
    addBase(0.08, depth - 0.84, -hw + 0.03, 0);
  }
  if (doorSide !== 'east') {
    addWall(depth - 0.8, height - 0.14, hw, height / 2, 0, -Math.PI / 2);
    addBase(0.08, depth - 0.84, hw - 0.03, 0);
  } else {
    const seg = (depth - 0.84) / 2 - doorHalf;
    if (seg > 0.2) {
      addWall(seg, height - 0.14, hw, height / 2, -doorHalf - seg / 2, -Math.PI / 2);
      addWall(seg, height - 0.14, hw, height / 2, doorHalf + seg / 2, -Math.PI / 2);
      addBase(0.08, seg, hw - 0.03, -doorHalf - seg / 2);
      addBase(0.08, seg, hw - 0.03, doorHalf + seg / 2);
    }
    const headerH = Math.max(0.2, height - 2.75);
    addWall(doorHalf * 2 + 0.12, headerH, hw, height - headerH / 2 - 0.05, 0, -Math.PI / 2);
  }
  if (doorSide !== 'north') {
    addWall(width - 0.8, height - 0.14, 0, height / 2, -hd, 0);
    addBase(width - 0.84, 0.08, 0, -hd + 0.03);
  }
  if (doorSide !== 'south') {
    addWall(width - 0.8, height - 0.14, 0, height / 2, hd, Math.PI);
    addBase(width - 0.84, 0.08, 0, hd - 0.03);
  } else {
    const seg = (width - 0.84) / 2 - doorHalf;
    if (seg > 0.2) {
      addWall(seg, height - 0.14, -doorHalf - seg / 2, height / 2, hd, Math.PI);
      addWall(seg, height - 0.14, doorHalf + seg / 2, height / 2, hd, Math.PI);
      addBase(seg, 0.08, -doorHalf - seg / 2, hd - 0.03);
      addBase(seg, 0.08, doorHalf + seg / 2, hd - 0.03);
    }
    const headerH = Math.max(0.2, height - 2.75);
    addWall(doorHalf * 2 + 0.12, headerH, 0, height - headerH / 2 - 0.05, hd, Math.PI);
  }
}

function makeGlobePendant(
  textures: TextureBundle,
  mats: DressingMats,
  dropLen = 0.78,
  globeColor = '#fff4dc',
  glowColor = '#ffcb7a'
): THREE.Group {
  const pg = new THREE.Group();
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.05, 12), mats.brassMat);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, dropLen, 8), mats.brassMat);
  rod.position.y = -dropLen / 2;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.095, 0.09, 12), mats.brassMat);
  collar.position.y = -dropLen;
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.175, 14, 12),
    new THREE.MeshStandardMaterial({
      color: globeColor,
      emissive: glowColor,
      emissiveIntensity: 1.55,
      roughness: 0.22,
    })
  );
  globe.position.y = -dropLen - 0.16;
  pg.add(canopy, rod, collar, globe);
  addGlow(pg, textures, 0, -dropLen - 0.16, 0, 1.9, 0.34, glowColor);
  return pg;
}

function makeBrassWallSconce(textures: TextureBundle, mats: DressingMats, glowColor = '#ffc874'): THREE.Group {
  const sg = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.03, 12), mats.brassMat);
  plate.rotation.x = Math.PI / 2;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.18), mats.brassMat);
  arm.position.set(0, 0, 0.09);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.04, 0.05, 10), mats.brassMat);
  cup.position.set(0, 0.04, 0.17);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.085, 10, 8),
    new THREE.MeshStandardMaterial({ color: '#fff4da', emissive: glowColor, emissiveIntensity: 1.9, roughness: 0.2 })
  );
  bulb.position.set(0, 0.12, 0.17);
  sg.add(plate, arm, cup, bulb);
  addGlow(sg, textures, 0, 0.12, 0.17, 0.85, 0.3, glowColor);
  return sg;
}

export function makeGarlandSwag(span: number, sag: number, mats: DressingMats, bulbCount = 5): THREE.Group {
  const gg = new THREE.Group();
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 12; i++) {
    const u = i / 12;
    const x = (u - 0.5) * span;
    const y = -Math.sin(u * Math.PI) * sag;
    pts.push(new THREE.Vector3(x, y, 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const foliage = new THREE.Mesh(new THREE.TubeGeometry(curve, 18, 0.09, 6, false), mats.wreathMat);
  gg.add(foliage);
  const bulbMat = new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffbc54', emissiveIntensity: 2.5 });
  for (let i = 0; i < bulbCount; i++) {
    const p = curve.getPoint((i + 0.5) / bulbCount);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.045, 6, 6), bulbMat);
    b.position.set(p.x, p.y - 0.06, p.z + 0.08);
    gg.add(b);
  }
  // Small berry bow accents at both ends
  for (const sx of [-span / 2, span / 2]) {
    const bow = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.1, 0.1), mats.berryRedMat);
    bow.position.set(sx, 0, 0.06);
    gg.add(bow);
  }
  return gg;
}

function makeDoorMat(textures: TextureBundle): THREE.Mesh {
  const mat = new THREE.Mesh(
    new THREE.BoxGeometry(0.95, 0.03, 1.55),
    new THREE.MeshStandardMaterial({ map: textures.doorMat, roughness: 0.94 })
  );
  return mat;
}

function makeWainscotingAndBeams(
  g: THREE.Group,
  width: number,
  depth: number,
  height: number,
  doorSide: 'east' | 'west' | 'north' | 'south',
  wainscotColor: string,
  mats: DressingMats
) {
  const hw = width / 2 - 0.44;
  const hd = depth / 2 - 0.44;
  const wsMat = new THREE.MeshStandardMaterial({ color: wainscotColor, roughness: 0.72 });
  const wsH = 1.08;
  const doorHalf = 1.12;

  const addPanel = (w: number, d: number, x: number, z: number) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, wsH, d), wsMat);
    p.position.set(x, wsH / 2 + 0.08, z);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(w + 0.02, 0.08, d + 0.02), mats.darkWoodMat);
    rail.position.set(x, wsH + 0.12, z);
    g.add(p, rail);
  };

  if (doorSide !== 'west') addPanel(0.06, depth - 0.88, -hw, 0);
  if (doorSide !== 'east') addPanel(0.06, depth - 0.88, hw, 0);
  else {
    const seg = (depth - 0.88) / 2 - doorHalf;
    if (seg > 0.2) {
      addPanel(0.06, seg, hw, -doorHalf - seg / 2);
      addPanel(0.06, seg, hw, doorHalf + seg / 2);
    }
  }
  if (doorSide !== 'north') addPanel(width - 0.88, 0.06, 0, -hd);
  if (doorSide !== 'south') addPanel(width - 0.88, 0.06, 0, hd);
  else {
    const seg = (width - 0.88) / 2 - doorHalf;
    if (seg > 0.2) {
      addPanel(seg, 0.06, -doorHalf - seg / 2, hd);
      addPanel(seg, 0.06, doorHalf + seg / 2, hd);
    }
  }

  // Exposed warm timber ceiling rafters + diagonal knee-brace trusses + crown cornice molding
  const corniceH = height - 0.14;
  for (const [cx, cz, cw, cd] of [
    [0, -hd, width - 0.84, 0.14],
    [0, hd, width - 0.84, 0.14],
    [-hw, 0, 0.14, depth - 0.84],
    [hw, 0, 0.14, depth - 0.84],
  ]) {
    const corn = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.18, cd), mats.darkWoodMat);
    corn.position.set(cx, corniceH, cz);
    g.add(corn);
  }

  const beamCount = 3;
  for (let i = 0; i < beamCount; i++) {
    const z = -hd * 0.62 + (i / (beamCount - 1)) * (hd * 1.24);
    const beam = new THREE.Mesh(new THREE.BoxGeometry(width - 0.8, 0.22, 0.24), mats.darkWoodMat);
    beam.position.set(0, height - 0.22, z);
    g.add(beam);
    // Decorative oak knee braces framing the truss ends
    for (const s of [-1, 1]) {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.72, 0.16), mats.darkWoodMat);
      brace.position.set(s * (hw - 0.28), height - 0.48, z);
      brace.rotation.z = s * 0.68;
      g.add(brace);
    }
  }
}

function makeCoatRack(mats: DressingMats, coatColor = '#681d2a', scarfColor = '#183b32'): THREE.Group {
  const cr = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.3, 0.08, 10), mats.darkWoodMat);
  base.position.y = 0.04;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.048, 1.75, 8), mats.darkWoodMat);
  pole.position.y = 0.88;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.22, 6), mats.brassMat);
    peg.position.set(Math.cos(a) * 0.1, 1.62, Math.sin(a) * 0.1);
    peg.rotation.z = Math.PI * 0.35;
    peg.rotation.y = -a;
    cr.add(peg);
  }
  const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.68, 0.05), new THREE.MeshStandardMaterial({ color: scarfColor, roughness: 0.9 }));
  scarf.position.set(0.16, 1.26, 0.05);
  scarf.rotation.z = 0.12;
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 0.18, 10), new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.85 }));
  hat.position.set(-0.08, 1.78, 0);
  cr.add(base, pole, scarf, hat);
  return cr;
}

function makeTeddyBear(coatColor = '#a67245', scarfColor = '#183b32'): THREE.Group {
  const tg = new THREE.Group();
  const fur = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.92 });
  const body = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 10), fur);
  body.position.y = 0.13;
  body.scale.set(0.95, 1.08, 0.88);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), fur);
  head.position.y = 0.3;
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), fur);
    ear.position.set(s * 0.075, 0.38, 0);
    const leg = new THREE.Mesh(new THREE.SphereGeometry(0.048, 8, 8), fur);
    leg.position.set(s * 0.068, 0.05, 0.06);
    tg.add(ear, leg);
  }
  const scarf = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.02, 6, 10), new THREE.MeshStandardMaterial({ color: scarfColor, roughness: 0.88 }));
  scarf.rotation.x = Math.PI / 2;
  scarf.position.y = 0.22;
  tg.add(body, head, scarf);
  return tg;
}

function makeToyTrain(): THREE.Group {
  const g = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: '#8a2230', roughness: 0.48 });
  const brass = new THREE.MeshStandardMaterial({ color: '#d4a459', metalness: 0.8, roughness: 0.28 });
  const dark = new THREE.MeshStandardMaterial({ color: '#22262f', roughness: 0.55 });
  const base = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.16), dark);
  base.position.y = 0.08;
  const boiler = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.22, 10), red);
  boiler.rotation.z = Math.PI / 2;
  boiler.position.set(0.06, 0.17, 0);
  const cab = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.16), red);
  cab.position.set(-0.1, 0.2, 0);
  const stack = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.022, 0.1, 8), brass);
  stack.position.set(0.13, 0.25, 0);
  g.add(base, boiler, cab, stack);
  return g;
}

function makeNutcracker(): THREE.Group {
  const g = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: '#7a1f2d', roughness: 0.6 });
  const gold = new THREE.MeshStandardMaterial({ color: '#d4a459', metalness: 0.78, roughness: 0.28 });
  const blk = new THREE.MeshStandardMaterial({ color: '#1c1d22', roughness: 0.6 });
  const skin = new THREE.MeshStandardMaterial({ color: '#efc9aa', roughness: 0.72 });
  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.06, 0.18, 8), blk);
  legs.position.y = 0.09;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.18, 8), red);
  torso.position.y = 0.26;
  const head = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.1, 8), skin);
  head.position.y = 0.39;
  const hat = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.05, 0.14, 8), blk);
  hat.position.y = 0.5;
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.03, 8), gold);
  belt.position.y = 0.2;
  g.add(legs, torso, head, hat, belt);
  return g;
}

function makeGiftBox(w: number, h: number, d: number, wrapColor: string, ribbonColor: string): THREE.Group {
  const g = new THREE.Group();
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: wrapColor, roughness: 0.58 }));
  box.position.y = h / 2;
  const rMat = new THREE.MeshStandardMaterial({ color: ribbonColor, metalness: 0.45, roughness: 0.34 });
  const rx = new THREE.Mesh(new THREE.BoxGeometry(w + 0.015, h + 0.015, Math.min(w, d) * 0.18), rMat);
  rx.position.y = h / 2;
  const rz = new THREE.Mesh(new THREE.BoxGeometry(Math.min(w, d) * 0.18, h + 0.015, d + 0.015), rMat);
  rz.position.y = h / 2;
  const bow = new THREE.Mesh(new THREE.TorusGeometry(Math.min(w, d) * 0.18, 0.024, 6, 12), rMat);
  bow.position.y = h + 0.03;
  bow.rotation.x = Math.PI / 2;
  g.add(box, rx, rz, bow);
  return g;
}

function makeBistroChair(mats: DressingMats, cushionColor = '#681d2a'): THREE.Group {
  const cg = new THREE.Group();
  const seat = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.2, 0.06, 12), new THREE.MeshStandardMaterial({ color: cushionColor, roughness: 0.85 }));
  seat.position.y = 0.46;
  for (const [lx, lz] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]]) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.46, 6), mats.darkWoodMat);
    leg.position.set(lx, 0.23, lz);
    cg.add(leg);
  }
  const backRing = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.022, 6, 14, Math.PI), mats.darkWoodMat);
  backRing.position.set(0, 0.72, -0.16);
  for (const sx of [-0.14, 0, 0.14]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.28, 6), mats.darkWoodMat);
    post.position.set(sx, 0.6, -0.16);
    cg.add(post);
  }
  cg.add(seat, backRing);
  return cg;
}

/**
 * 1. SUGARPLUM CAFÉ — Viennese Winter Patisserie
 * Palette: warm ivory plaster, sage/pistachio wainscoting, Calacatta marble, espresso walnut, brushed brass, burgundy accents.
 */
export function dressCafeInterior(g: THREE.Group, w: number, d: number, h: number, textures: TextureBundle, mats: DressingMats) {
  addPlasterShellAndCeiling(g, w, d, h, 'east', '#f5ecdb', '#fbf4e6', '#3d5347', textures);
  makeWainscotingAndBeams(g, w, d, h, 'east', '#5c7364', mats);

  // Full edge-to-edge checkered Parisian marble-and-slate floor
  const tile = new THREE.Mesh(
    new THREE.PlaneGeometry(w - 0.86, d - 0.86),
    new THREE.MeshStandardMaterial({ map: textures.cafeTileFloor, roughness: 0.48 })
  );
  tile.rotation.x = -Math.PI / 2;
  tile.position.set(0, 0.095, 0);
  g.add(tile);

  // Recessed walnut wainscoting molding trim frames along north/south walls
  const trimStripMat = new THREE.MeshStandardMaterial({ color: '#e9dcc6', roughness: 0.58 });
  for (const sz of [-d / 2 + 0.48, d / 2 - 0.48]) {
    for (const px of [-2.4, -0.8, 0.8, 2.4]) {
      const panelFrame = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.72, 0.03), trimStripMat);
      panelFrame.position.set(px, 0.62, sz);
      const inner = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.56, 0.04), new THREE.MeshStandardMaterial({ color: '#546b5c', roughness: 0.74 }));
      inner.position.set(px, 0.62, sz);
      g.add(panelFrame, inner);
    }
  }

  // Welcome doormat & brass architrave frame inside east doorway
  const dm = makeDoorMat(textures);
  dm.position.set(w / 2 - 0.95, 0.115, 0);
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 2.45), mats.creamTrimMat);
  doorHeader.position.set(w / 2 - 0.44, 2.74, 0);
  const doorGarland = makeGarlandSwag(2.4, 0.22, mats, 5);
  doorGarland.position.set(w / 2 - 0.52, 2.92, 0);
  doorGarland.rotation.y = Math.PI / 2;
  g.add(dm, doorHeader, doorGarland);

  // Marble-cream pastry counter top slab + fluted front slats + brass footrail
  const marbleMat = new THREE.MeshStandardMaterial({ color: '#f6f0e6', roughness: 0.22, metalness: 0.06 });
  const topSlab = new THREE.Mesh(new THREE.BoxGeometry(1.58, 0.1, 5.02), marbleMat);
  topSlab.position.set(-2.8, 1.03, 0);
  const brassLip = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 5.04), mats.brassMat);
  brassLip.position.set(-2.01, 1.01, 0);
  const footRail = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 4.65, 8), mats.brassMat);
  footRail.rotation.x = Math.PI / 2;
  footRail.position.set(-1.92, 0.22, 0);
  g.add(topSlab, brassLip, footRail);
  for (let i = 0; i < 16; i++) {
    const slat = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.88, 6), mats.darkWoodMat);
    slat.position.set(-2.08, 0.52, -2.25 + i * 0.3);
    g.add(slat);
  }

  // Sculpted Viennese patisserie display case: brass frame + multi-tier cake stands, macarons, croissants & tarts!
  const caseBase = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.08, 2.04), mats.brassMat);
  caseBase.position.set(-2.62, 1.09, -0.5);
  const caseShelf = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.03, 1.98), marbleMat);
  caseShelf.position.set(-2.62, 1.38, -0.5);
  g.add(caseBase, caseShelf);
  for (const [cx, cz] of [[-2.98, -1.5], [-2.26, -1.5], [-2.98, 0.5], [-2.26, 0.5]]) {
    const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.62, 6), mats.brassMat);
    bar.position.set(cx, 1.4, cz);
    g.add(bar);
  }
  // Bottom tier: berry tart, chocolate ganache torte, pistachio cake, cream pavlova
  const cakeSpecs: Array<[number, string, string]> = [
    [-1.18, '#6e1e2b', '#e8c4c0'],
    [-0.72, '#3d241c', '#f2e0c4'],
    [-0.26, '#7a9e6d', '#f5eed8'],
    [0.18, '#f5ecda', '#b02a38'],
  ];
  for (const [cz, baseCol, topCol] of cakeSpecs) {
    const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.03, 14), marbleMat);
    plate.position.set(-2.6, 1.14, cz);
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.155, 0.13, 14), new THREE.MeshStandardMaterial({ color: baseCol, roughness: 0.6 }));
    body.position.set(-2.6, 1.22, cz);
    const frost = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.145, 0.045, 14), new THREE.MeshStandardMaterial({ color: topCol, roughness: 0.45 }));
    frost.position.set(-2.6, 1.3, cz);
    g.add(plate, body, frost);
  }
  // Crystal glass cloche domes over signature patisserie cakes
  const clocheMat = new THREE.MeshPhysicalMaterial({ color: '#f2f7fc', transparent: true, opacity: 0.34, roughness: 0.08, clearcoat: 1.0, depthWrite: false });
  for (const cz of [-1.18, -0.26]) {
    const dome = new THREE.Mesh(new THREE.SphereGeometry(0.185, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), clocheMat);
    dome.position.set(-2.6, 1.15, cz);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), mats.brassMat);
    knob.position.set(-2.6, 1.35, cz);
    g.add(dome, knob);
  }
  // Scalloped burgundy velvet counter valance trim
  const valMat = new THREE.MeshStandardMaterial({ color: '#6b1c2b', roughness: 0.88 });
  for (let i = 0; i < 10; i++) {
    const scallop = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.035, 12, 1, false, 0, Math.PI), valMat);
    scallop.rotation.z = Math.PI / 2;
    scallop.rotation.y = Math.PI / 2;
    scallop.position.set(-2.0, 0.96, -2.16 + i * 0.48);
    g.add(scallop);
  }
  // Upper shelf: pastel macarons & golden butter croissants
  const macCols = ['#e6a8b2', '#9ab892', '#f0d8a8', '#c8a6c0', '#d8b48a', '#f2e6cf'];
  for (let i = 0; i < 6; i++) {
    const mz = -1.26 + i * 0.28;
    const mac = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.065, 0.055, 10), new THREE.MeshStandardMaterial({ color: macCols[i], roughness: 0.52 }));
    mac.position.set(-2.58, 1.43, mz);
    g.add(mac);
  }
  for (let i = 0; i < 3; i++) {
    const crois = new THREE.Mesh(new THREE.TorusGeometry(0.065, 0.028, 7, 10, Math.PI * 1.3), new THREE.MeshStandardMaterial({ color: '#c88d4c', roughness: 0.62 }));
    crois.rotation.x = Math.PI / 2;
    crois.position.set(-2.72, 1.42, -0.95 + i * 0.48);
    g.add(crois);
  }

  // Hand-lettered vintage chalkboard menu behind counter + flanking brass sconces
  const menuFrame = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.56, 2.52), mats.brassMat);
  menuFrame.position.set(-3.82, 2.74, 0);
  const menuBoard = new THREE.Mesh(
    new THREE.PlaneGeometry(2.36, 1.42),
    new THREE.MeshStandardMaterial({ map: textures.cafeMenuBoard, roughness: 0.72 })
  );
  menuBoard.rotation.y = Math.PI / 2;
  menuBoard.position.set(-3.76, 2.74, 0);
  g.add(menuFrame, menuBoard);
  for (const sz of [-1.75, 1.75]) {
    const sc = makeBrassWallSconce(textures, mats, '#ffd080');
    sc.position.set(-3.82, 2.68, sz);
    sc.rotation.y = Math.PI / 2;
    g.add(sc);
  }

  // Double back-bar oak shelving lined with coffee tins, syrups & porcelain teacups
  for (const sy of [1.56, 2.02]) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.06, 4.9), mats.darkWoodMat);
    sh.position.set(-3.68, sy, 0);
    g.add(sh);
  }
  const bottleColors = ['#681d2a', '#2c5b48', '#c99d5a', '#f2e8d4', '#314864', '#a86434', '#8c222e'];
  for (let i = 0; i < 12; i++) {
    const z = -2.05 + i * 0.37;
    const isTin = i % 3 === 0;
    const obj = new THREE.Mesh(
      new THREE.CylinderGeometry(isTin ? 0.09 : 0.055, isTin ? 0.09 : 0.06, isTin ? 0.24 : 0.28, 10),
      new THREE.MeshStandardMaterial({ color: bottleColors[i % bottleColors.length], roughness: isTin ? 0.3 : 0.18, metalness: isTin ? 0.6 : 0.12 })
    );
    obj.position.set(-3.66, isTin ? 1.71 : 1.73, z);
    g.add(obj);
  }
  for (let i = 0; i < 7; i++) {
    const mug = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.055, 0.12, 10),
      new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? '#faf4e8' : '#d8c5a8', roughness: 0.22 })
    );
    mug.position.set(-3.66, 2.11, -1.8 + i * 0.6);
    g.add(mug);
  }

  // Espresso brass accents & register + hanging copper mug rack
  const reg = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.34, 0.36), mats.brassMat);
  reg.position.set(-2.65, 1.24, 0.38);
  const cupStack = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.065, 0.24, 10), marbleMat);
  cupStack.position.set(-2.85, 1.2, 1.88);
  const boilerCap = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.26, 0.16, 12), mats.brassMat);
  boilerCap.position.set(-2.8, 1.68, 1.45);
  const gauge = new THREE.Mesh(new THREE.CircleGeometry(0.08, 14), new THREE.MeshStandardMaterial({ color: '#fff3d8', emissive: '#ffbc58', emissiveIntensity: 0.5 }));
  gauge.rotation.y = Math.PI / 2;
  gauge.position.set(-2.46, 1.42, 1.45);
  g.add(reg, cupStack, boilerCap, gauge);

  // Cozy bistro chairs around BOTH window tables (EXACT SEAT_ANCHORS coordinates!) + teacup settings
  for (const tz of [-1.8, 1.8]) {
    const chL = makeBistroChair(mats, '#702030');
    chL.position.set(1.22, 0.08, tz);
    chL.rotation.y = Math.PI / 2;
    const chR = makeBistroChair(mats, '#264d3e');
    chR.position.set(2.0, 0.08, tz + (tz < 0 ? -0.78 : 0.78));
    chR.rotation.y = tz < 0 ? 0 : Math.PI;
    const saucer = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.072, 0.022, 12), marbleMat);
    saucer.position.set(1.75, 0.83, tz - 0.25);
    const tinyCup = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.038, 0.072, 12), marbleMat);
    tinyCup.position.set(1.75, 0.87, tz - 0.25);
    const menuCard = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.18, 0.015), new THREE.MeshStandardMaterial({ color: '#f5ecdb', roughness: 0.8 }));
    menuCard.position.set(2.26, 0.91, tz + 0.18);
    menuCard.rotation.x = -0.18;
    const tblCandle = makeCandleStick(textures, mats, 0.11, '#fff3dc');
    tblCandle.position.set(2.02, 0.83, tz + 0.04);
    const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.046, 0.1, 10), marbleMat);
    vase.position.set(2.04, 0.88, tz - 0.18);
    const roseBud = new THREE.Mesh(new THREE.SphereGeometry(0.042, 8, 8), new THREE.MeshStandardMaterial({ color: '#c47b86', roughness: 0.65 }));
    roseBud.position.set(2.04, 0.97, tz - 0.18);
    g.add(chL, chR, saucer, tinyCup, menuCard, tblCandle, vase, roseBud);
  }

  // Velvet rose-burgundy curtains flanking arched east windows + moulded cream arches
  for (const wz of [-2.05, 2.05]) {
    const curt = makeCurtainPair(1.38, 1.82, '#722030', mats);
    curt.position.set(w / 2 - 0.48, 1.8, wz);
    curt.rotation.y = -Math.PI / 2;
    const archTrim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.08, 6, 18, Math.PI), mats.creamTrimMat);
    archTrim.rotation.y = -Math.PI / 2;
    archTrim.position.set(w / 2 - 0.46, 2.58, wz);
    g.add(curt, archTrim);
  }
  const topGarland = makeGarlandSwag(4.8, 0.3, mats, 7);
  topGarland.position.set(-3.7, 3.74, 0);
  topGarland.rotation.y = Math.PI / 2;
  g.add(topGarland);

  // Opal milk-glass globe pendant lamps (replaces legacy raw bulb!)
  for (const [lx, lz, drop] of [[-2.35, -1.25, 0.72], [-2.35, 1.25, 0.72], [1.95, -1.78, 0.92], [1.95, 1.78, 0.92]] as const) {
    const lamp = makeGlobePendant(textures, mats, drop, '#fff6e4', '#ffcf82');
    lamp.position.set(lx, h - 0.12, lz);
    g.add(lamp);
  }

  // Coat rack, framed winter artwork & gilded café mirror
  const cr = makeCoatRack(mats, '#681d2a', '#c99d5a');
  cr.position.set(3.2, 0.08, -2.95);
  const artN = new THREE.Mesh(new THREE.PlaneGeometry(1.52, 0.96), new THREE.MeshStandardMaterial({ map: textures.hearthPainting, roughness: 0.45 }));
  artN.position.set(0.2, 2.35, -d / 2 + 0.48);
  const frameN = new THREE.Mesh(new THREE.BoxGeometry(1.68, 1.12, 0.06), mats.brassMat);
  frameN.position.set(0.2, 2.35, -d / 2 + 0.44);
  const mirrorFrame = new THREE.Mesh(new THREE.CylinderGeometry(0.68, 0.68, 0.06, 24), mats.brassMat);
  mirrorFrame.rotation.x = Math.PI / 2;
  mirrorFrame.position.set(0.2, 2.35, d / 2 - 0.44);
  const mirrorGlass = new THREE.Mesh(
    new THREE.CircleGeometry(0.6, 24),
    new THREE.MeshStandardMaterial({ color: '#c8d6e2', metalness: 0.72, roughness: 0.16 })
  );
  mirrorGlass.rotation.y = Math.PI;
  mirrorGlass.position.set(0.2, 2.35, d / 2 - 0.48);
  g.add(cr, frameN, artN, mirrorFrame, mirrorGlass);

  // Balanced patisserie lighting: warm brass pendant glow + soft cool east-window winter twilight fill
  const cafeWarm = new THREE.PointLight('#ffcb82', 13.5, 11.5, 1.65);
  cafeWarm.position.set(-1.35, 2.85, 0);
  const cafeCool = new THREE.PointLight('#9abce0', 6.8, 9.5, 1.7);
  cafeCool.position.set(2.85, 2.15, 0.2);
  g.add(cafeWarm, cafeCool);
}

/**
 * 2. THE HEARTH — Cozy Victorian Fireplace Lounge
 */
export function dressHearthInterior(g: THREE.Group, w: number, d: number, h: number, textures: TextureBundle, mats: DressingMats) {
  makeWainscotingAndBeams(g, w, d, h, 'east', '#5c3c2d', mats);

  const dm = makeDoorMat(textures);
  dm.position.set(w / 2 - 0.95, 0.115, 0);
  g.add(dm);

  // Carved walnut mantel shelf, corbels, stone firebox hood & brass fender
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.85, 0.18, 1.65), mats.stoneMat);
  plinth.position.set(0, 0.14, 2.45);
  const mantel = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.16, 1.45), mats.darkWoodMat);
  mantel.position.set(0, 2.18, 2.68);
  const hoodLintel = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.24, 0.32), mats.darkWoodMat);
  hoodLintel.position.set(0, 1.46, 2.06);
  const breastHood = new THREE.Mesh(new THREE.BoxGeometry(2.75, 1.95, 0.72), mats.stoneMat);
  breastHood.position.set(0, 3.16, 2.98);
  const fender = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.14, 0.08), mats.brassMat);
  fender.position.set(0, 0.3, 1.72);
  g.add(hoodLintel, breastHood);
  // Coffered Tudor oak wall pilasters along north/west walls
  for (const px of [-w * 0.36, -w * 0.12, w * 0.12, w * 0.36]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.16, h - 0.3, 0.08), mats.darkWoodMat);
    pil.position.set(px, h / 2, -d / 2 + 0.46);
    g.add(pil);
  }
  // Crossed birch logs inside firebox over glowing ember bed
  const emberBed = new THREE.Mesh(
    new THREE.BoxGeometry(1.25, 0.14, 0.45),
    new THREE.MeshStandardMaterial({ color: '#42160c', emissive: '#e64c12', emissiveIntensity: 1.5, roughness: 0.9 })
  );
  emberBed.position.set(0, 0.28, 2.2);
  for (const r of [-0.45, 0.45]) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.11, 0.85, 8), new THREE.MeshStandardMaterial({ color: '#7a5a44', roughness: 0.92 }));
    log.rotation.z = Math.PI / 2;
    log.rotation.y = r;
    log.position.set(0, 0.42, 2.18);
    g.add(log);
  }
  g.add(plinth, mantel, fender, emberBed);

  // Fireplace brass tool stand & woven basket of birch firewood beside hearth
  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.42, 10), new THREE.MeshStandardMaterial({ color: '#8a5d36', roughness: 0.88 }));
  basket.position.set(-1.95, 0.3, 2.25);
  for (let i = 0; i < 4; i++) {
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.065, 0.48, 7), new THREE.MeshStandardMaterial({ color: '#d8cbb8', roughness: 0.9 }));
    fl.position.set(-1.95 + (i % 2 - 0.5) * 0.14, 0.52, 2.25 + (i < 2 ? -0.06 : 0.06));
    fl.rotation.z = (i - 1.5) * 0.14;
    g.add(fl);
  }
  const toolStand = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.06, 10), mats.brassMat);
  toolStand.position.set(1.88, 0.14, 2.25);
  const toolRod = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.78, 6), mats.brassMat);
  toolRod.position.set(1.88, 0.53, 2.25);
  g.add(basket, toolStand, toolRod);

  // Framed Alpine twilight oil painting mounted on the front face of the stone chimney breast (z = 2.1)
  const paintFrame = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.94, 0.08), mats.brassMat);
  paintFrame.position.set(0, 2.74, 2.08);
  const paint = new THREE.Mesh(
    new THREE.PlaneGeometry(1.62, 0.8),
    new THREE.MeshStandardMaterial({ map: textures.hearthPainting, roughness: 0.5 })
  );
  paint.rotation.y = Math.PI;
  paint.position.set(0, 2.74, 2.03);
  const mantelGarland = makeGarlandSwag(3.5, 0.24, mats, 6);
  mantelGarland.position.set(0, 2.28, 1.98);
  mantelGarland.rotation.y = Math.PI;
  const cL = makeCandleStick(textures, mats, 0.2);
  cL.position.set(-1.45, 2.26, 2.15);
  const cR = makeCandleStick(textures, mats, 0.2);
  cR.position.set(1.45, 2.26, 2.15);
  g.add(paintFrame, paint, mantelGarland, cL, cR);

  // Plush tartan accent pillows & cream knit throw blanket draped over existing sofas!
  const plaidMat = new THREE.MeshStandardMaterial({ map: textures.plaidFabric, roughness: 0.88 });
  const creamMat = new THREE.MeshStandardMaterial({ color: '#efe3cd', roughness: 0.92 });
  for (const px of [-0.72, 0.72]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.36, 0.16), plaidMat);
    pil.position.set(px, 0.88, -1.32);
    pil.rotation.z = px < 0 ? 0.16 : -0.16;
    pil.rotation.x = 0.18;
    g.add(pil);
  }
  const throwBlanket = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.52, 0.9), creamMat);
  throwBlanket.position.set(1.06, 0.58, -1.12);
  g.add(throwBlanket);

  // Storytelling props on edge of coffee table (leaving center open for placed drinks!)
  const openBook = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 0.26), new THREE.MeshStandardMaterial({ color: '#f3e7cf', roughness: 0.85 }));
  openBook.position.set(-0.38, 0.47, 0.35);
  openBook.rotation.y = 0.25;
  const tableCandle = makeCandleStick(textures, mats, 0.12);
  tableCandle.position.set(0.42, 0.45, 0.12);
  g.add(openBook, tableCandle);

  // Rich multi-shelf books packing the existing west-wall bookshelf
  const bookCols = ['#681d2a', '#183b32', '#263850', '#c99d5a', '#7f382f', '#4a3228', '#d9c5a0'];
  for (const sy of [0.5, 0.96, 1.84]) {
    for (let i = 0; i < 8; i++) {
      const bh = 0.24 + (i % 3) * 0.045;
      const bk = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, bh, 0.14),
        new THREE.MeshStandardMaterial({ color: bookCols[(i + Math.round(sy * 3)) % bookCols.length], roughness: 0.78 })
      );
      bk.position.set(-3.16, sy + bh / 2, 0.35 + i * 0.2);
      g.add(bk);
    }
  }
  const brassGlobe = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10), new THREE.MeshStandardMaterial({ color: '#a89268', roughness: 0.45, metalness: 0.4 }));
  brassGlobe.position.set(-3.16, 2.34, 1.65);
  g.add(brassGlobe);

  // Extra ornaments & wrapped gifts around indoor miniature tree!
  const bulbMat = new THREE.MeshStandardMaterial({ color: '#fff2bd', emissive: '#ffbd52', emissiveIntensity: 2.3 });
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const r = i % 2 === 0 ? 0.56 : 0.36;
    const oy = i % 2 === 0 ? 0.78 : 1.38;
    const o = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 8), i % 3 === 0 ? mats.berryRedMat : bulbMat);
    o.position.set(2.7 + Math.cos(a) * r, oy, 1.4 + Math.sin(a) * r);
    g.add(o);
  }
  g.add(
    (() => { const b = makeGiftBox(0.38, 0.28, 0.36, '#7a1f2d', '#c99d5a'); b.position.set(2.35, 0.1, 1.88); b.rotation.y = 0.3; return b; })(),
    (() => { const b = makeGiftBox(0.32, 0.22, 0.3, '#183b32', '#e8c47a'); b.position.set(2.92, 0.1, 1.98); b.rotation.y = -0.4; return b; })()
  );

  // Forest velvet drapes framing north window + coat rack
  const drapes = makeCurtainPair(1.4, 1.78, '#183b32', mats);
  drapes.position.set(1.9, 1.8, -d / 2 + 0.48);
  const cr = makeCoatRack(mats, '#183b32', '#8c2836');
  cr.position.set(3.2, 0.08, -2.5);
  const doorGarland = makeGarlandSwag(2.6, 0.24, mats, 5);
  doorGarland.position.set(w / 2 - 0.56, 3.05, 0);
  doorGarland.rotation.y = Math.PI / 2;
  const hearthLantern = makeCandleStick(textures, mats, 0.16, '#fff4d8');
  hearthLantern.position.set(-2.9, 1.0, -2.2);
  g.add(drapes, cr, doorGarland, hearthLantern);
}

/**
 * 3. SECRET POST OFFICE — Georgian Royal Mailroom & Sorting Office
 * Palette: ochre-cream plaster, deep royal British green wainscoting, aged oak plank floor, antique brass & wax-seal red.
 */
export function dressPostOfficeInterior(g: THREE.Group, w: number, d: number, h: number, textures: TextureBundle, mats: DressingMats) {
  addPlasterShellAndCeiling(g, w, d, h, 'east', '#ede2cb', '#f2ead9', '#19352b', textures);
  makeWainscotingAndBeams(g, w, d, h, 'east', '#1c4436', mats);

  // Wide-plank aged oak floor covering interior + woven Persian runner
  const oakFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(w - 0.86, d - 0.86),
    new THREE.MeshStandardMaterial({
      map: textures.oakFloorPlank,
      bumpMap: textures.oakFloorBump,
      bumpScale: 0.032,
      color: '#d4be9e',
      roughness: 0.72,
    })
  );
  oakFloor.rotation.x = -Math.PI / 2;
  oakFloor.position.y = 0.095;
  g.add(oakFloor);

  const runner = new THREE.Mesh(
    new THREE.PlaneGeometry(3.4, 2.1),
    new THREE.MeshStandardMaterial({ map: textures.persianRug, roughness: 0.96 })
  );
  runner.rotation.x = -Math.PI / 2;
  runner.position.set(0.35, 0.115, 0);
  const dm = makeDoorMat(textures);
  dm.position.set(w / 2 - 0.95, 0.12, 0);
  const doorFanlight = new THREE.Mesh(new THREE.TorusGeometry(1.06, 0.07, 6, 18, Math.PI), mats.brassMat);
  doorFanlight.rotation.y = -Math.PI / 2;
  doorFanlight.position.set(w / 2 - 0.47, 2.75, 0);
  // Georgian cream fluted pilasters flanking the rear sorting wall
  for (const pz of [-d * 0.34, 0, d * 0.34]) {
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.08, h - 0.35, 0.22), mats.creamTrimMat);
    pil.position.set(-w / 2 + 0.46, h / 2, pz);
    g.add(pil);
  }
  g.add(runner, dm, doorFanlight);

  // Brass teller grille bars with turned finials & central pass-through arch
  for (const gz of [-1.72, -1.32, 1.32, 1.72]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.74, 8), mats.brassMat);
    post.position.set(-1.38, 1.33, gz);
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), mats.brassMat);
    fin.position.set(-1.38, 1.73, gz);
    g.add(post, fin);
  }
  for (const bz of [-1.52, 1.52]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.055, 0.48), mats.brassMat);
    bar.position.set(-1.38, 1.68, bz);
    g.add(bar);
  }

  // Emerald-shade banker's desk lamp + brass balance parcel scale + inkwell + bell + wax seal kit
  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 12), mats.brassMat);
  lampBase.position.set(-1.68, 0.99, -0.58);
  const lampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 8), mats.brassMat);
  lampStem.position.set(-1.68, 1.14, -0.58);
  const lampShade = new THREE.Mesh(
    new THREE.BoxGeometry(0.3, 0.12, 0.16),
    new THREE.MeshStandardMaterial({ color: '#1b6b4c', emissive: '#2da86e', emissiveIntensity: 0.95, roughness: 0.25 })
  );
  lampShade.position.set(-1.62, 1.3, -0.58);
  addGlow(g, textures, -1.62, 1.22, -0.58, 1.45, 0.36, '#ffda88');

  const scaleBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.05, 12), mats.brassMat);
  scaleBase.position.set(-1.82, 0.985, 1.15);
  const scaleStem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.32, 8), mats.brassMat);
  scaleStem.position.set(-1.82, 1.16, 1.15);
  const scaleArm = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.028, 0.36), mats.brassMat);
  scaleArm.position.set(-1.82, 1.3, 1.15);
  const bell = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 8, 0, Math.PI * 2, 0, Math.PI / 2), mats.brassMat);
  bell.position.set(-1.55, 0.97, 0.62);
  const waxSeal = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.015, 10), mats.berryRedMat);
  waxSeal.position.set(-1.62, 0.98, 0.18);
  g.add(lampBase, lampStem, lampShade, scaleBase, scaleStem, scaleArm, bell, waxSeal);

  // TRUE 3D open-front mahogany pigeonhole sorting wall (replaces solid box!)
  const backPanel = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.32, 3.84), mats.darkWoodMat);
  backPanel.position.set(-3.04, 1.56, 0);
  g.add(backPanel);
  for (let r = 0; r <= 4; r++) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.055, 3.88), mats.darkWoodMat);
    shelf.position.set(-2.82, 0.44 + r * 0.54, 0);
    g.add(shelf);
    if (r < 4) {
      for (let c = 0; c < 6; c++) {
        const tag = new THREE.Mesh(new THREE.BoxGeometry(0.018, 0.036, 0.18), mats.brassMat);
        tag.position.set(-2.58, 0.44 + r * 0.54, -1.56 + c * 0.626);
        g.add(tag);
      }
    }
  }
  const pigeonCornice = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.1, 4.02), mats.brassMat);
  pigeonCornice.position.set(-2.8, 2.72, 0);
  g.add(pigeonCornice);
  for (let c = 0; c <= 6; c++) {
    const div = new THREE.Mesh(new THREE.BoxGeometry(0.46, 2.24, 0.045), mats.darkWoodMat);
    div.position.set(-2.82, 1.54, -1.88 + c * 0.626);
    g.add(div);
  }
  const envCols = ['#f3e7cf', '#e6d3b1', '#8c2836', '#c9a672', '#264b3b'];
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 6; c++) {
      const letter = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.16 + ((r + c) % 3) * 0.06, 0.36),
        new THREE.MeshStandardMaterial({ color: envCols[(r * 2 + c) % envCols.length], roughness: 0.82 })
      );
      letter.position.set(-2.78, 0.56 + r * 0.54, -1.56 + c * 0.626);
      letter.rotation.y = ((r + c) % 2 === 0 ? 1 : -1) * 0.08;
      g.add(letter);
    }
  }

  // Twine-tied kraft parcels with crimson wax seals stacked near counter
  const kraftMat = new THREE.MeshStandardMaterial({ color: '#c49d72', roughness: 0.86 });
  for (const [px, py, pz, pw, ph, pd, ry] of [
    [-0.95, 0.23, -2.18, 0.46, 0.32, 0.4, 0.22],
    [-0.92, 0.52, -2.15, 0.34, 0.24, 0.3, -0.35],
    [-0.42, 0.2, -2.35, 0.38, 0.26, 0.36, -0.14],
  ] as const) {
    const pBox = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), kraftMat);
    pBox.position.set(px, py, pz);
    pBox.rotation.y = ry;
    const twine = new THREE.Mesh(new THREE.BoxGeometry(pw + 0.02, ph + 0.02, 0.03), mats.creamTrimMat);
    twine.position.copy(pBox.position);
    twine.rotation.y = ry;
    const seal = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.015, 10), mats.berryRedMat);
    seal.position.set(px, py + ph / 2 + 0.012, pz);
    g.add(pBox, twine, seal);
  }

  // Antique patron writing lectern vignette (ink bottle & quill) against south wall
  const lecPost = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.92, 0.14), mats.darkWoodMat);
  lecPost.position.set(1.85, 0.54, -2.25);
  const lecTop = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.08, 0.54), mats.darkWoodMat);
  lecTop.position.set(1.85, 1.02, -2.25);
  lecTop.rotation.x = 0.18;
  const lecPaper = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.018, 0.3), mats.creamTrimMat);
  lecPaper.position.set(1.78, 1.08, -2.24);
  lecPaper.rotation.x = 0.18;
  const lecInk = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.048, 0.08, 8), new THREE.MeshStandardMaterial({ color: '#1a2736', roughness: 0.2 }));
  lecInk.position.set(2.12, 1.1, -2.32);
  const lecQuill = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.014, 0.28, 6), mats.creamTrimMat);
  lecQuill.position.set(2.16, 1.22, -2.32);
  lecQuill.rotation.z = -0.34;
  g.add(lecPost, lecTop, lecPaper, lecInk, lecQuill);

  // Plump canvas mail sacks with crimson stripe resting beside south edge of desk
  const sackMat = new THREE.MeshStandardMaterial({ color: '#c4ab87', roughness: 0.94 });
  for (let i = 0; i < 3; i++) {
    const sack = new THREE.Mesh(new THREE.SphereGeometry(0.3 - i * 0.025, 12, 10), sackMat);
    sack.scale.set(0.95, 1.32, 0.95);
    sack.position.set(-0.35 + i * 0.46, 0.42, 2.28 - (i % 2) * 0.22);
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.025, 6, 12), mats.berryRedMat);
    band.rotation.x = Math.PI / 2;
    band.position.set(sack.position.x, 0.48, sack.position.z);
    g.add(sack, band);
  }

  // Framed vintage stamp chart, sconces & glowing wall clock
  const chartFrame = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.16, 0.06), mats.brassMat);
  chartFrame.position.set(0.2, 2.28, -d / 2 + 0.44);
  const chart = new THREE.Mesh(new THREE.PlaneGeometry(1.46, 1.0), new THREE.MeshStandardMaterial({ map: textures.postStampChart, roughness: 0.62 }));
  chart.position.set(0.2, 2.28, -d / 2 + 0.48);
  const clockBezel = new THREE.Mesh(new THREE.TorusGeometry(0.41, 0.055, 8, 24), mats.brassMat);
  clockBezel.rotation.y = Math.PI / 2;
  clockBezel.position.set(-2.96, 3.16, 0);
  const clock = new THREE.Mesh(new THREE.CircleGeometry(0.38, 22), new THREE.MeshStandardMaterial({ map: textures.clockFace, emissive: '#ffcf70', emissiveIntensity: 0.42 }));
  clock.rotation.y = Math.PI / 2;
  clock.position.set(-2.94, 3.16, 0);
  g.add(chartFrame, chart, clockBezel, clock);
  for (const sz of [-2.2, 2.2]) {
    const sc = makeBrassWallSconce(textures, mats, '#ffd080');
    sc.position.set(-2.98, 2.55, sz);
    sc.rotation.y = Math.PI / 2;
    g.add(sc);
  }

  // Festive garland & brass pendant globes
  const gar = makeGarlandSwag(3.8, 0.24, mats, 6);
  gar.position.set(-1.38, 2.98, 0);
  gar.rotation.y = Math.PI / 2;
  const pLamp = makeGlobePendant(textures, mats, 0.78, '#fff2d8', '#ffc46e');
  pLamp.position.set(0.45, h - 0.12, 0);
  const pLamp2 = makeGlobePendant(textures, mats, 0.68, '#fff2d8', '#ffc46e');
  pLamp2.position.set(-1.95, h - 0.12, 0);
  g.add(gar, pLamp, pLamp2);

  // Balanced warm brass desk glow + cool twilight doorway fill
  const postWarm = new THREE.PointLight('#ffbd62', 13.0, 10.5, 1.65);
  postWarm.position.set(-1.0, 2.55, -0.2);
  const postCool = new THREE.PointLight('#9abce0', 6.2, 8.5, 1.7);
  postCool.position.set(2.1, 2.2, 0.2);
  g.add(postWarm, postCool);
}

/**
 * 4. SANTA'S WORKSHOP — Nordic Alpine Toymaker's Atelier
 * Palette: warm honey-pine planks, cream lime-plaster, dressed hearthstone forge, cranberry-red accents, amber lanterns.
 */
export function dressWorkshopInterior(g: THREE.Group, w: number, d: number, h: number, textures: TextureBundle, mats: DressingMats) {
  addPlasterShellAndCeiling(g, w, d, h, 'south', '#f0e2c8', '#efe4cf', '#5a2824', textures);
  makeWainscotingAndBeams(g, w, d, h, 'south', '#6d3028', mats);

  // Warm honey-pine wide-plank workshop floor
  const pineFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(w - 0.86, d - 0.86),
    new THREE.MeshStandardMaterial({
      map: textures.oakFloorPlank,
      bumpMap: textures.oakFloorBump,
      bumpScale: 0.032,
      color: '#e0ba8a',
      roughness: 0.72,
    })
  );
  pineFloor.rotation.x = -Math.PI / 2;
  pineFloor.position.y = 0.095;
  g.add(pineFloor);

  // Braided wool rug & welcome doormat
  const rug = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.7), new THREE.MeshStandardMaterial({ map: textures.persianRug, roughness: 0.96 }));
  rug.rotation.x = -Math.PI / 2;
  rug.position.set(0, 0.115, 0.55);
  const dm = makeDoorMat(textures);
  dm.rotation.y = Math.PI / 2;
  dm.position.set(0, 0.12, d / 2 - 0.95);
  g.add(rug, dm);

  // Dressed hearthstone toymaker forge hearth on west side (with arched hood & glowing embers)
  const forgeStoneMat = new THREE.MeshStandardMaterial({
    map: textures.hearthStone,
    bumpMap: textures.hearthStoneBump,
    bumpScale: 0.058,
    color: '#c9bba8',
    roughness: 0.92,
  });
  const forgeBack = new THREE.Mesh(new THREE.BoxGeometry(0.46, 3.2, 1.85), forgeStoneMat);
  forgeBack.position.set(-w / 2 + 0.62, 1.68, -2.0);
  const forgeHood = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.24, 2.02), mats.darkWoodMat);
  forgeHood.position.set(-w / 2 + 0.76, 1.56, -2.0);
  const forgeFirebox = new THREE.Mesh(
    new THREE.BoxGeometry(0.28, 0.72, 0.94),
    new THREE.MeshStandardMaterial({ color: '#1f120c', roughness: 0.95 })
  );
  forgeFirebox.position.set(-w / 2 + 0.84, 0.48, -2.0);
  const forgeGlow = new THREE.Mesh(
    new THREE.BoxGeometry(0.18, 0.42, 0.68),
    new THREE.MeshStandardMaterial({ color: '#ffae42', emissive: '#e85d1a', emissiveIntensity: 2.0 })
  );
  forgeGlow.position.set(-w / 2 + 0.92, 0.36, -2.0);
  addGlow(g, textures, -w / 2 + 1.04, 0.54, -2.0, 1.85, 0.48, '#ff9d3b');
  // Festive mini stockings & evergreen garland draped across the forge mantel
  const fGar = makeGarlandSwag(1.85, 0.18, mats, 5);
  fGar.rotation.y = Math.PI / 2;
  fGar.position.set(-w / 2 + 1.15, 1.56, -2.0);
  for (let i = 0; i < 3; i++) {
    const sock = new THREE.Mesh(
      new THREE.BoxGeometry(0.07, 0.28, 0.13),
      i % 2 === 0 ? mats.berryRedMat : new THREE.MeshStandardMaterial({ color: '#1b4738', roughness: 0.9 })
    );
    sock.position.set(-w / 2 + 1.16, 1.28, -2.52 + i * 0.52);
    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.075, 0.15), mats.creamTrimMat);
    cuff.position.set(-w / 2 + 1.16, 1.41, -2.52 + i * 0.52);
    g.add(sock, cuff);
  }
  g.add(forgeBack, forgeHood, forgeFirebox, forgeGlow, fGar);

  // Framed "TOYMAKER'S LIST" board on north wall above workbench
  const brdFrame = new THREE.Mesh(new THREE.BoxGeometry(2.88, 1.66, 0.08), mats.brassMat);
  brdFrame.position.set(0, 2.68, -d / 2 + 0.45);
  const brd = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 1.5), new THREE.MeshStandardMaterial({ map: textures.workshopBoard, roughness: 0.7 }));
  brd.position.set(0, 2.68, -d / 2 + 0.5);
  g.add(brdFrame, brd);

  // Artisan workbench details: wrapping paper rolls, paint jars, brass ribbon rack, wooden dollhouse, train, teddy, nutcracker!
  ['#781f2e', '#1c4a38', '#d4a459', '#f2e4cc'].forEach((col, i) => {
    const roll = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.78, 12), new THREE.MeshStandardMaterial({ color: col, roughness: 0.52 }));
    roll.rotation.z = Math.PI / 2;
    roll.position.set(-2.05 + i * 0.88, 1.03, -2.35);
    g.add(roll);
  });
  const toyTrain = makeToyTrain();
  toyTrain.position.set(-1.35, 0.92, -1.68);
  const bearBench = makeTeddyBear('#a67245', '#183b32');
  bearBench.position.set(0.35, 0.92, -1.68);
  const nut = makeNutcracker();
  nut.position.set(1.35, 0.92, -1.72);
  const halfWrap = makeGiftBox(0.46, 0.34, 0.42, '#681d2a', '#e8c47a');
  halfWrap.position.set(2.05, 0.92, -1.68);
  // Handcrafted miniature wooden dollhouse craft piece on workbench
  const dhBase = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.28, 0.24), new THREE.MeshStandardMaterial({ color: '#e6d3b5', roughness: 0.75 }));
  dhBase.position.set(0.84, 1.06, -1.8);
  const dhRoof = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.18, 4), new THREE.MeshStandardMaterial({ color: '#7a202d', roughness: 0.7 }));
  dhRoof.rotation.y = Math.PI / 4;
  dhRoof.position.set(0.84, 1.29, -1.8);
  const dhWin = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 0.08), new THREE.MeshStandardMaterial({ color: '#ffefc2', emissive: '#ffbc52', emissiveIntensity: 1.5 }));
  dhWin.position.set(0.84, 1.06, -1.675);
  // Colorful paint pots beside the toy train + brass ribbon-spool rack
  ['#c9383c', '#2b7a5b', '#e6b852', '#35608f'].forEach((pc, i) => {
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.12, 10), new THREE.MeshStandardMaterial({ color: pc, roughness: 0.45 }));
    pot.position.set(-0.65 + i * 0.16, 0.98, -1.65);
    g.add(pot);
  });
  // Warm delicate fairy light bulbs strung beneath the Toymaker's List board
  const wsFairyMat = new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffbc54', emissiveIntensity: 2.2 });
  for (let i = 0; i < 7; i++) {
    const fb = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), wsFairyMat);
    fb.position.set(-1.35 + i * 0.45, 1.78 - Math.sin((i / 6) * Math.PI) * 0.1, -d / 2 + 0.52);
    g.add(fb);
  }
  g.add(toyTrain, bearBench, nut, halfWrap, dhBase, dhRoof, dhWin);

  // TRUE open-front honey-pine toy shelving units lining west & east walls (real planks + upright posts!)
  const pineShelfMat = new THREE.MeshStandardMaterial({ color: '#8f5d38', roughness: 0.65 });
  for (const sx of [-w / 2 + 0.85, w / 2 - 0.85]) {
    const zCenter = sx < 0 ? 0.5 : 0.05;
    for (const pz of [-1.45, 0, 1.45]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.56, 2.6, 0.07), mats.darkWoodMat);
      post.position.set(sx, 1.38, zCenter + pz);
      g.add(post);
    }
    const giftCols = ['#762230', '#1d4c3b', '#c99d5a', '#2c4460', '#efe3cf'];
    for (let r = 0; r < 3; r++) {
      const plankY = 0.62 + r * 0.78;
      const plank = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.06, 2.98), pineShelfMat);
      plank.position.set(sx, plankY, zCenter);
      g.add(plank);
      for (let k = 0; k < 4; k++) {
        const gz = zCenter - 1.05 + k * 0.7;
        const gy = plankY + 0.03;
        if ((r + k) % 3 === 0) {
          const b = makeTeddyBear(k % 2 === 0 ? '#a87042' : '#d8c098', '#8c222e');
          b.position.set(sx + (sx < 0 ? 0.08 : -0.08), gy, gz);
          b.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
          g.add(b);
        } else if ((r + k) % 3 === 1) {
          const n = makeNutcracker();
          n.position.set(sx + (sx < 0 ? 0.08 : -0.08), gy, gz);
          g.add(n);
        } else {
          const gb = makeGiftBox(0.36, 0.28, 0.36, giftCols[(r * 2 + k) % giftCols.length], '#e8c47a');
          gb.position.set(sx + (sx < 0 ? 0.08 : -0.08), gy, gz);
          g.add(gb);
        }
      }
    }
  }

  // Stacked wrapped presents tucked into northwest & northeast corners
  const stackA = makeGiftBox(0.68, 0.48, 0.62, '#183b32', '#e8c47a');
  stackA.position.set(-2.9, 0.08, 2.25);
  const stackB = makeGiftBox(0.52, 0.36, 0.48, '#7a1f2d', '#f1e4c8');
  stackB.position.set(-2.35, 0.08, 2.5);
  const stackC = makeGiftBox(0.64, 0.52, 0.58, '#8c2836', '#d4a459');
  stackC.position.set(2.85, 0.08, 2.25);
  g.add(stackA, stackB, stackC);

  // Brass pendant lamps & evergreen overhead ceiling swag
  for (const lx of [-2.1, 2.1]) {
    const lamp = makeGlobePendant(textures, mats, 0.85, '#fff0cc', '#ffba5c');
    lamp.position.set(lx, h - 0.14, -0.4);
    g.add(lamp);
  }
  const gar = makeGarlandSwag(6.4, 0.36, mats, 9);
  gar.position.set(0, h - 0.48, 0.25);
  g.add(gar);

  // Balanced workshop lighting: warm amber forge/lamp + cool north-sky bounce
  const wsWarm = new THREE.PointLight('#ffbb62', 14.5, 11.5, 1.6);
  wsWarm.position.set(-0.6, 2.85, -0.6);
  const wsCool = new THREE.PointLight('#9abce0', 6.5, 9.5, 1.7);
  wsCool.position.set(2.2, 2.4, 1.6);
  g.add(wsWarm, wsCool);
}

/**
 * 5. CENTRAL STATION — Alpine Express Platform Canopy, Signage & Luggage
 */
export interface StationPlatformHandle {
  updateBoard: (rows: Array<{ name: string; etaText: string; isCurrent: boolean }>, statusLine: string) => void;
}

export function dressCentralStationPlatform(root: THREE.Group, textures: TextureBundle, mats: DressingMats): StationPlatformHandle {
  const sg = new THREE.Group();
  sg.position.set(22.9, 0.72, -9.0);

  // Wrought-iron canopy columns & snow-dusted shelter roof tucked toward the station building (-X edge)
  const canopyX = -1.15;
  for (const cz of [-3.8, -1.2, 1.2, 3.8]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 3.25, 8), mats.ironMat);
    col.position.set(canopyX, 1.62, cz);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.32), mats.ironMat);
    foot.position.set(canopyX, 0.09, cz);
    sg.add(col, foot);
  }
  const roof = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.16, 8.8), new THREE.MeshStandardMaterial({ color: '#2b3340', roughness: 0.75 }));
  roof.position.set(canopyX + 0.15, 3.3, 0);
  const roofSnow = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.12, 8.6), mats.snowRoofMat);
  roofSnow.position.set(canopyX + 0.15, 3.42, 0);
  sg.add(roof, roofSnow);

  // Enameled burgundy-and-gold "CENTRAL STATION" signboard
  const signBack = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.85, 3.4), mats.darkWoodMat);
  signBack.position.set(canopyX + 1.35, 3.05, 0);
  const signFace = new THREE.Mesh(new THREE.PlaneGeometry(3.25, 0.76), new THREE.MeshStandardMaterial({ map: textures.stationSign, roughness: 0.35 }));
  signFace.rotation.y = Math.PI / 2;
  signFace.position.set(canopyX + 1.41, 3.05, 0);
  sg.add(signBack, signFace);

  // LIVE CanvasTexture Departure / Arrival Board driven directly by the real train schedule!
  const boardCanvas = document.createElement('canvas');
  boardCanvas.width = 512;
  boardCanvas.height = 340;
  const bctx = boardCanvas.getContext('2d');
  const boardTex = new THREE.CanvasTexture(boardCanvas);
  boardTex.colorSpace = THREE.SRGBColorSpace;
  boardTex.needsUpdate = true;

  let lastBoardKey = '';
  const updateBoard = (rows: Array<{ name: string; etaText: string; isCurrent: boolean }>, statusLine: string) => {
    const key = `${statusLine}|${rows.map((r) => `${r.name}:${r.etaText}:${r.isCurrent ? 1 : 0}`).join(',')}`;
    if (key === lastBoardKey || !bctx) return;
    lastBoardKey = key;

    bctx.fillStyle = '#171f2c';
    bctx.fillRect(0, 0, 512, 340);
    bctx.strokeStyle = '#d4a359';
    bctx.lineWidth = 8;
    bctx.strokeRect(8, 8, 496, 324);

    bctx.fillStyle = '#681d2a';
    bctx.fillRect(18, 18, 476, 56);
    bctx.fillStyle = '#f8ecd4';
    bctx.font = 'bold 26px Georgia, serif';
    bctx.textAlign = 'center';
    bctx.fillText('ALPINE EXPRESS · ARRIVALS', 256, 55);

    bctx.fillStyle = '#e8c47a';
    bctx.font = 'bold 17px Georgia, serif';
    bctx.fillText(statusLine.slice(0, 42), 256, 102);

    bctx.strokeStyle = 'rgba(212,163,89,0.45)';
    bctx.lineWidth = 2;
    bctx.beginPath();
    bctx.moveTo(28, 118);
    bctx.lineTo(484, 118);
    bctx.stroke();

    rows.slice(0, 4).forEach((row, idx) => {
      const y = 160 + idx * 44;
      bctx.fillStyle = row.isCurrent ? 'rgba(201,157,90,0.2)' : 'rgba(255,255,255,0.03)';
      bctx.fillRect(26, y - 26, 460, 36);
      bctx.textAlign = 'left';
      bctx.fillStyle = row.isCurrent ? '#ffe39c' : '#f1e8d9';
      bctx.font = `${row.isCurrent ? 'bold ' : ''}20px Georgia, serif`;
      bctx.fillText(row.name.slice(0, 22), 40, y);
      bctx.textAlign = 'right';
      bctx.fillStyle = row.isCurrent ? '#8ce8a8' : '#e8c47a';
      bctx.font = 'bold 19px monospace';
      bctx.fillText(row.etaText, 472, y);
    });

    boardTex.needsUpdate = true;
  };
  updateBoard(
    [
      { name: 'Central Station', etaText: 'NOW', isCurrent: true },
      { name: 'Pine Ridge Halt', etaText: '18s', isCurrent: false },
      { name: 'Frostbell Overlook', etaText: '36s', isCurrent: false },
      { name: 'North Gate Bridge', etaText: '52s', isCurrent: false },
    ],
    'LIVE SCHEDULE · SYNCING'
  );

  const depFrame = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.12, 1.62), mats.darkWoodMat);
  depFrame.position.set(-1.92, 1.85, 2.55);
  const depFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.48, 0.98),
    new THREE.MeshStandardMaterial({
      map: boardTex,
      emissive: new THREE.Color('#ffda96'),
      emissiveMap: boardTex,
      emissiveIntensity: 0.48,
      roughness: 0.35,
    })
  );
  depFace.rotation.y = Math.PI / 2;
  depFace.position.set(-1.85, 1.85, 2.55);
  sg.add(depFrame, depFace);

  // Platform evergreen garland + warm lanterns
  const platGar = makeGarlandSwag(7.8, 0.25, mats, 9);
  platGar.position.set(canopyX + 1.25, 2.75, 0);
  platGar.rotation.y = Math.PI / 2;
  sg.add(platGar);

  // Victorian slatted-wood & scrolled cast-iron waiting benches + strapped vintage luggage!
  const makeVictorianBench = (bz: number) => {
    const bg = new THREE.Group();
    bg.position.set(-1.45, 0, bz);
    // Cast-iron scrolled leg ends
    for (const lz of [-0.72, 0.72]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.46, 0.07), mats.ironMat);
      leg.position.set(0, 0.23, lz);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.06, 0.07), mats.ironMat);
      arm.position.set(-0.02, 0.62, lz);
      const armPost = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.2, 0.07), mats.ironMat);
      armPost.position.set(0.2, 0.54, lz);
      bg.add(leg, arm, armPost);
    }
    // Warm slatted timber seat & backrest
    for (let s = 0; s < 3; s++) {
      const slat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.055, 1.66), mats.darkWoodMat);
      slat.position.set(-0.16 + s * 0.16, 0.475, 0);
      bg.add(slat);
    }
    for (let b = 0; b < 3; b++) {
      const bslat = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.11, 1.66), mats.darkWoodMat);
      bslat.position.set(-0.24, 0.63 + b * 0.15, 0);
      bg.add(bslat);
    }
    const brassCrest = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.04, 1.68), mats.brassMat);
    brassCrest.position.set(-0.24, 1.0, 0);
    bg.add(brassCrest);
    return bg;
  };
  sg.add(makeVictorianBench(-2.5));
  const trunk1 = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.34, 0.74), new THREE.MeshStandardMaterial({ color: '#6b3e24', roughness: 0.7 }));
  trunk1.position.set(-1.35, 0.17, -3.75);
  trunk1.rotation.y = 0.2;
  const strap1 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.36, 0.06), mats.brassMat);
  strap1.position.set(-1.35, 0.17, -3.55);
  strap1.rotation.y = 0.2;
  const strap2 = strap1.clone();
  strap2.position.z = -3.95;
  const trunk2 = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.24, 0.56), new THREE.MeshStandardMaterial({ color: '#7a222f', roughness: 0.68 }));
  trunk2.position.set(-1.35, 0.46, -3.72);
  trunk2.rotation.y = -0.15;
  const clasp2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.08, 0.08), mats.brassMat);
  clasp2.position.set(-1.35, 0.48, -3.72);
  clasp2.rotation.y = -0.15;
  sg.add(trunk1, strap1, strap2, trunk2, clasp2);

  // Hanging glowing station clock
  const clkFront = new THREE.Mesh(new THREE.CircleGeometry(0.36, 18), new THREE.MeshStandardMaterial({ map: textures.clockFace, emissive: '#ffcf72', emissiveIntensity: 0.55 }));
  clkFront.rotation.y = Math.PI / 2;
  clkFront.position.set(canopyX + 1.38, 2.25, -1.2);
  sg.add(clkFront);

  // Brass-and-gold safe boarding edge stripe along the trackside curb
  const safeCurb = new THREE.Mesh(
    new THREE.BoxGeometry(0.14, 0.04, 9.2),
    new THREE.MeshStandardMaterial({ color: '#e2b859', roughness: 0.55, metalness: 0.25 })
  );
  safeCurb.position.set(1.92, 0.08, 0);
  sg.add(safeCurb);

  // Framed route map board mounted facing waiting passengers
  const rmFrame = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.05, 1.4), mats.darkWoodMat);
  rmFrame.position.set(-1.92, 1.85, -2.55);
  const rmFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.28, 0.94),
    new THREE.MeshStandardMaterial({ map: textures.paperMap, roughness: 0.55 })
  );
  rmFace.rotation.y = Math.PI / 2;
  rmFace.position.set(-1.86, 1.85, -2.55);
  sg.add(rmFrame, rmFace);

  // Second sheltered Victorian waiting bench + vintage brass luggage cart
  sg.add(makeVictorianBench(2.45));
  const cartDeck = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 1.15), mats.darkWoodMat);
  cartDeck.position.set(-0.95, 0.24, 3.9);
  const cartRail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.92, 8), mats.brassMat);
  cartRail.position.set(-0.95, 0.72, 4.42);
  const bagOnCart = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 0.56), new THREE.MeshStandardMaterial({ color: '#263850', roughness: 0.65 }));
  bagOnCart.position.set(-0.95, 0.43, 3.85);
  sg.add(cartDeck, cartRail, bagOnCart);

  // Holly wreaths mounted on outer canopy columns
  for (const cz of [-3.8, 3.8]) {
    const wreath = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.075, 7, 16), mats.wreathMat);
    wreath.rotation.y = Math.PI / 2;
    wreath.position.set(canopyX + 0.1, 2.38, cz);
    const bow = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.12, 0.18), mats.berryRedMat);
    bow.position.set(canopyX + 0.16, 2.16, cz);
    sg.add(wreath, bow);
  }

  // Brass globe pendant lanterns hanging beneath the canopy
  for (const lz of [-2.8, 0, 2.8]) {
    const lamp = makeGlobePendant(textures, mats, 0.34, '#fff4dc', '#ffbe62');
    lamp.position.set(canopyX + 0.55, 3.24, lz);
    sg.add(lamp);
  }
  const stLight = new THREE.PointLight('#ffca74', 22, 12, 1.45);
  stLight.position.set(0.2, 2.8, 0);
  sg.add(stLight);

  root.add(sg);
  return { updateBoard };
}
