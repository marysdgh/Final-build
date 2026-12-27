import * as THREE from 'three';
import type { TextureBundle } from '../textures';

export const GIFT_ATELIER_ORIGIN = new THREE.Vector3(-120, 0, 0);

export interface GiftAtelierHandles {
  root: THREE.Group;
  origin: THREE.Vector3;
  setActive: (active: boolean) => void;
  update: (elapsed: number) => void;
  dispose: () => void;
}

function addGlowSprite(
  parent: THREE.Object3D,
  textures: TextureBundle | undefined,
  x: number,
  y: number,
  z: number,
  scale: number,
  opacity = 0.42,
  color = '#ffca78'
) {
  if (!textures?.softGlow) return;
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
}

function makeAtelierGiftBox(
  w: number,
  h: number,
  d: number,
  paperColor: string,
  ribbonColor: string,
  brassMat?: THREE.Material
): THREE.Group {
  const gg = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: paperColor, roughness: 0.56 })
  );
  box.position.y = h / 2;
  const lid = new THREE.Mesh(
    new THREE.BoxGeometry(w + 0.03, Math.min(0.08, h * 0.24), d + 0.03),
    new THREE.MeshStandardMaterial({ color: paperColor, roughness: 0.48 })
  );
  lid.position.y = h - Math.min(0.03, h * 0.1);
  const rMat =
    brassMat && ribbonColor === '#d4a359'
      ? brassMat
      : new THREE.MeshStandardMaterial({ color: ribbonColor, roughness: 0.34, metalness: 0.28 });
  const r1 = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, h + 0.02, Math.max(0.04, d * 0.14)), rMat);
  r1.position.y = h / 2;
  const r2 = new THREE.Mesh(new THREE.BoxGeometry(Math.max(0.04, w * 0.14), h + 0.02, d + 0.04), rMat);
  r2.position.y = h / 2;
  gg.add(box, lid, r1, r2);
  for (const s of [-1, 1]) {
    const loop = new THREE.Mesh(new THREE.TorusGeometry(Math.min(w, d) * 0.18, 0.018, 6, 12), rMat);
    loop.position.set(s * Math.min(w, d) * 0.14, h + 0.055, 0);
    loop.rotation.y = s * 0.45;
    gg.add(loop);
  }
  return gg;
}

function makeScallopedTier(radius: number, height: number, lobes: number): THREE.BufferGeometry {
  const geo = new THREE.ConeGeometry(radius, height, lobes * 4, 3);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const r = Math.hypot(x, z);
    if (r < 0.05) continue;
    const ang = Math.atan2(z, x);
    const frac = 1 - (y + height / 2) / height;
    const wave = 1 + Math.sin(ang * lobes) * 0.18 * frac;
    const droop = -Math.max(0, Math.sin(ang * lobes)) * 0.09 * frac;
    pos.setX(i, x * wave);
    pos.setZ(i, z * wave);
    pos.setY(i, y + droop);
  }
  geo.computeVertexNormals();
  return geo;
}

function makeWreath(wreathMat: THREE.Material, bowMat: THREE.Material, brassMat: THREE.Material, radius = 0.44): THREE.Group {
  const wg = new THREE.Group();
  const ring = new THREE.Mesh(new THREE.TorusGeometry(radius, radius * 0.22, 8, 22), wreathMat);
  wg.add(ring);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const bauble = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 0.12, 8, 8),
      i % 2 === 0 ? bowMat : brassMat
    );
    bauble.position.set(Math.cos(a) * radius, Math.sin(a) * radius, radius * 0.16);
    wg.add(bauble);
  }
  for (const s of [-1, 1]) {
    const lp = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.22, radius * 0.06, 6, 12), bowMat);
    lp.position.set(s * radius * 0.2, radius * 0.85, radius * 0.18);
    lp.rotation.y = s * 0.35;
    wg.add(lp);
  }
  return wg;
}

function makeGarlandSwag(span: number, sag: number, wreathMat: THREE.Material, berryMat: THREE.Material, bulbCount = 7): THREE.Group {
  const gg = new THREE.Group();
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= 14; i++) {
    const u = i / 14;
    pts.push(new THREE.Vector3((u - 0.5) * span, -Math.sin(u * Math.PI) * sag, 0));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 22, 0.085, 6, false), wreathMat);
  gg.add(tube);
  const bulbMat = new THREE.MeshStandardMaterial({
    color: '#fff2c6',
    emissive: '#ffbc54',
    emissiveIntensity: 2.0,
    roughness: 0.2,
  });
  for (let i = 0; i < bulbCount; i++) {
    const p = curve.getPoint((i + 0.5) / bulbCount);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 8, 6), i % 3 === 1 ? berryMat : bulbMat);
    bulb.position.set(p.x, p.y - 0.03, 0.08);
    gg.add(bulb);
  }
  return gg;
}

function makeOpalPendant(
  textures: TextureBundle | undefined,
  brassMat: THREE.Material,
  dropLen = 1.05
): THREE.Group {
  const pg = new THREE.Group();
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.07, 14), brassMat);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, dropLen, 8), brassMat);
  rod.position.y = -dropLen / 2;
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.11, 14), brassMat);
  collar.position.y = -dropLen;
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.46, 0.22, 18, 1, true),
    new THREE.MeshStandardMaterial({ color: '#c89b54', metalness: 0.78, roughness: 0.24, side: THREE.DoubleSide })
  );
  shade.position.y = -dropLen - 0.06;
  const globe = new THREE.Mesh(
    new THREE.SphereGeometry(0.19, 16, 12),
    new THREE.MeshStandardMaterial({
      color: '#fff5df',
      emissive: '#ffcb7a',
      emissiveIntensity: 1.65,
      roughness: 0.18,
    })
  );
  globe.position.y = -dropLen - 0.18;
  pg.add(canopy, rod, collar, shade, globe);
  addGlowSprite(pg, textures, 0, -dropLen - 0.18, 0, 2.35, 0.36, '#ffcb78');
  return pg;
}

function makeBrassSconce(textures: TextureBundle | undefined, brassMat: THREE.Material): THREE.Group {
  const sg = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.035, 14), brassMat);
  plate.rotation.x = Math.PI / 2;
  const arm = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.032, 0.2), brassMat);
  arm.position.set(0, 0, 0.1);
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.044, 0.055, 12), brassMat);
  cup.position.set(0, 0.05, 0.18);
  const bulb = new THREE.Mesh(
    new THREE.SphereGeometry(0.088, 12, 10),
    new THREE.MeshStandardMaterial({
      color: '#fff5dc',
      emissive: '#ffc76e',
      emissiveIntensity: 1.75,
      roughness: 0.2,
    })
  );
  bulb.position.set(0, 0.14, 0.18);
  sg.add(plate, arm, cup, bulb);
  addGlowSprite(sg, textures, 0, 0.14, 0.18, 1.0, 0.32, '#ffc974');
  return sg;
}

function makeAtelierHeaderTexture(title: string, subtitle: string, bg: string, fg: string): THREE.CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 144;
  const ctx = c.getContext('2d')!;
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 512, 144);
  ctx.strokeStyle = '#d4a359';
  ctx.lineWidth = 8;
  ctx.strokeRect(10, 10, 492, 124);
  ctx.strokeStyle = 'rgba(212,163,89,0.5)';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, 472, 104);
  ctx.fillStyle = fg;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 34px Georgia, serif';
  ctx.fillText(title, 256, 58);
  ctx.fillStyle = '#e8c987';
  ctx.font = 'italic 20px Georgia, serif';
  ctx.fillText(subtitle, 256, 98);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/**
 * Connected Twin-Wing Interior Chamber — Upgraded to Hearth Victorian Alpine Standard:
 * - West Wing (-128..-120): The Gift Atelier (coffered walnut beams, sculpted hearthstone fireplace with stockings,
 *   multi-tier scalloped Christmas tree, brass-framed open display shelves, wrapping table with snow globe & rolls, velvet drapes)
 * - East Wing (-120..-112): Evermore Post Office Wing (brass teller grilles, emerald banker lamp, brass scales,
 *   open-front mahogany pigeonhole sorting wall, twine-tied parcels, wax-seal desk vignette, framed holiday artwork)
 * Located at (-120, 0, 0) so town map / village buildings / pines & all collider footprints remain 100% undisturbed.
 */
export function buildGiftAtelierInterior(textures?: TextureBundle): GiftAtelierHandles {
  const root = new THREE.Group();
  root.position.copy(GIFT_ATELIER_ORIGIN);
  root.visible = false;

  const woodDark = new THREE.MeshStandardMaterial({ color: '#3b231b', roughness: 0.62 });
  const woodWalnut = new THREE.MeshStandardMaterial({ color: '#523226', roughness: 0.56 });
  const woodHoney = new THREE.MeshStandardMaterial({ color: '#835434', roughness: 0.54 });
  const floorMat = new THREE.MeshStandardMaterial({
    color: textures ? '#d8c2a4' : '#5c3823',
    map: textures?.oakFloorPlank,
    bumpMap: textures?.oakFloorBump,
    bumpScale: 0.032,
    roughness: 0.68,
  });
  const wallCream = new THREE.MeshStandardMaterial({
    color: textures ? '#f4e7d2' : '#e6d7be',
    map: textures?.plasterCream,
    bumpMap: textures?.plasterBump,
    bumpScale: 0.022,
    roughness: 0.88,
  });
  const wallBurgundy = new THREE.MeshStandardMaterial({
    color: '#5f1e2c',
    bumpMap: textures?.plasterBump,
    bumpScale: 0.018,
    roughness: 0.86,
  });
  const wallPine = new THREE.MeshStandardMaterial({
    color: '#1b4336',
    bumpMap: textures?.plasterBump,
    bumpScale: 0.018,
    roughness: 0.86,
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#d4a359', roughness: 0.24, metalness: 0.84 });
  const velvetRed = new THREE.MeshStandardMaterial({ color: '#781b2a', roughness: 0.88 });
  const velvetGreen = new THREE.MeshStandardMaterial({ color: '#1b4738', roughness: 0.88 });
  const creamTrim = new THREE.MeshStandardMaterial({ color: '#f4e9d4', roughness: 0.72 });
  const wreathMat = new THREE.MeshStandardMaterial({ color: '#194534', roughness: 0.86 });
  const berryMat = new THREE.MeshStandardMaterial({ color: '#9c2233', roughness: 0.42 });
  const stoneMat = new THREE.MeshStandardMaterial({
    color: '#c2b6a6',
    map: textures?.hearthStone,
    bumpMap: textures?.hearthStoneBump,
    bumpScale: 0.052,
    roughness: 0.9,
  });
  const snowGlass = new THREE.MeshStandardMaterial({
    color: '#20385c',
    emissive: '#3e6ca6',
    emissiveIntensity: 0.58,
    map: textures?.parlorWindow,
    roughness: 0.14,
  });
  const snowSill = new THREE.MeshStandardMaterial({ color: '#eef3f9', roughness: 0.88 });

  const W = 16; // local x: -8 .. +8
  const D = 10; // local z: -5 .. +5
  const H = 5.2;

  // Floor & Coffered Ceiling
  const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.2, D), floorMat);
  floor.position.set(0, -0.1, 0);
  const ceiling = new THREE.Mesh(new THREE.BoxGeometry(W, 0.2, D), wallCream);
  ceiling.position.set(0, H, 0);
  root.add(floor, ceiling);

  // Coffered walnut ceiling beams & brass corner rosettes
  for (const bx of [-6.0, -3.0, 0, 3.0, 6.0]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.28, D - 0.25), woodDark);
    beam.position.set(bx, H - 0.2, 0);
    root.add(beam);
  }
  for (const bz of [-2.4, 2.4]) {
    const cross = new THREE.Mesh(new THREE.BoxGeometry(W - 0.3, 0.22, 0.22), woodDark);
    cross.position.set(0, H - 0.22, bz);
    root.add(cross);
  }
  // Cream crown molding cornice running cleanly around top of walls
  const crownN = new THREE.Mesh(new THREE.BoxGeometry(W - 0.2, 0.18, 0.22), creamTrim);
  crownN.position.set(0, H - 0.18, -D / 2 + 0.18);
  const crownS = crownN.clone();
  crownS.position.z = D / 2 - 0.18;
  const crownW = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.18, D - 0.2), creamTrim);
  crownW.position.set(-W / 2 + 0.18, H - 0.18, 0);
  const crownE = crownW.clone();
  crownE.position.x = W / 2 - 0.18;
  root.add(crownN, crownS, crownW, crownE);

  // Exterior enclosing walls
  const northWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.3), wallCream);
  northWall.position.set(0, H / 2, -D / 2);
  const southWall = new THREE.Mesh(new THREE.BoxGeometry(W, H, 0.3), wallCream);
  southWall.position.set(0, H / 2, D / 2);
  const westWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, H, D), wallBurgundy);
  westWall.position.set(-W / 2, H / 2, 0);
  const eastWall = new THREE.Mesh(new THREE.BoxGeometry(0.3, H, D), wallPine);
  eastWall.position.set(W / 2, H / 2, 0);
  root.add(northWall, southWall, westWall, eastWall);

  // Recessed wainscoting panels with brass chair rail along north & south walls
  const wainN = new THREE.Mesh(new THREE.BoxGeometry(W, 1.32, 0.34), woodDark);
  wainN.position.set(0, 0.66, -D / 2 + 0.04);
  const wainS = new THREE.Mesh(new THREE.BoxGeometry(W, 1.32, 0.34), woodDark);
  wainS.position.set(0, 0.66, D / 2 - 0.04);
  const railN = new THREE.Mesh(new THREE.BoxGeometry(W - 0.3, 0.07, 0.09), brassMat);
  railN.position.set(0, 1.34, -D / 2 + 0.21);
  const railS = railN.clone();
  railS.position.z = D / 2 - 0.21;
  root.add(wainN, wainS, railN, railS);
  for (const px of [-6.4, -4.4, -2.4, 2.4, 4.4, 6.4]) {
    for (const sideZ of [-D / 2 + 0.22, D / 2 - 0.22]) {
      const panel = new THREE.Mesh(
        new THREE.BoxGeometry(1.42, 0.82, 0.04),
        px < 0 ? wallBurgundy : wallPine
      );
      panel.position.set(px, 0.68, sideZ);
      const trim = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.9, 0.025), woodWalnut);
      trim.position.set(px, 0.68, sideZ + (sideZ < 0 ? -0.008 : 0.008));
      root.add(trim, panel);
    }
  }

  // Warm Persian carpet runner connecting Atelier & Post Office through central arch
  const runnerMat = textures?.persianRug
    ? new THREE.MeshStandardMaterial({ map: textures.persianRug, roughness: 0.94 })
    : velvetRed;
  const runner = new THREE.Mesh(new THREE.BoxGeometry(11.6, 0.032, 2.3), runnerMat);
  runner.position.set(0, 0.016, 0.4);
  const runnerTrim = new THREE.Mesh(new THREE.BoxGeometry(11.82, 0.022, 2.48), brassMat);
  runnerTrim.position.set(0, 0.01, 0.4);
  root.add(runnerTrim, runner);

  // Plush central wing rugs framing wrapping table & teller lobby
  const westRug = new THREE.Mesh(
    new THREE.PlaneGeometry(5.2, 4.2),
    textures?.hearthRug ? new THREE.MeshStandardMaterial({ map: textures.hearthRug, roughness: 0.95 }) : velvetRed
  );
  westRug.rotation.x = -Math.PI / 2;
  westRug.position.set(-4.0, 0.024, -0.2);
  root.add(westRug);

  // Central Dividing Archway separating Gift Atelier (west) and Post Office (east)
  const archLeft = new THREE.Mesh(new THREE.BoxGeometry(0.4, H, 2.4), woodDark);
  archLeft.position.set(0, H / 2, -3.8);
  const archRight = new THREE.Mesh(new THREE.BoxGeometry(0.4, H, 2.0), woodDark);
  archRight.position.set(0, H / 2, 4.0);
  const archTop = new THREE.Mesh(new THREE.BoxGeometry(0.46, 1.15, 6.2), woodDark);
  archTop.position.set(0, H - 0.58, 0.2);
  const archTrim = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.14, 6.32), brassMat);
  archTrim.position.set(0, H - 1.18, 0.2);
  const archGarlandW = makeGarlandSwag(5.4, 0.34, wreathMat, berryMat, 9);
  archGarlandW.rotation.y = -Math.PI / 2;
  archGarlandW.position.set(-0.28, H - 1.16, 0.2);
  const archGarlandE = makeGarlandSwag(5.4, 0.34, wreathMat, berryMat, 9);
  archGarlandE.rotation.y = Math.PI / 2;
  archGarlandE.position.set(0.28, H - 1.16, 0.2);
  root.add(archLeft, archRight, archTop, archTrim, archGarlandW, archGarlandE);

  // Wing Header Plaques above arch
  const atelierTex = makeAtelierHeaderTexture('THE GIFT ATELIER', 'Bespoke Wrapping & Keepsakes', '#581a28', '#fbf0d8');
  const postTex = makeAtelierHeaderTexture('ROYAL POST WING', 'Parcels · Wax Seals · Express', '#183f32', '#fbf0d8');
  const plaqueW = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 0.86),
    new THREE.MeshStandardMaterial({ map: atelierTex, roughness: 0.45 })
  );
  plaqueW.rotation.y = -Math.PI / 2;
  plaqueW.position.set(-0.25, H - 0.56, 0.2);
  const plaqueE = new THREE.Mesh(
    new THREE.PlaneGeometry(3.1, 0.86),
    new THREE.MeshStandardMaterial({ map: postTex, roughness: 0.45 })
  );
  plaqueE.rotation.y = Math.PI / 2;
  plaqueE.position.set(0.25, H - 0.56, 0.2);
  root.add(plaqueW, plaqueE);

  // Snowy Arched Windows along North Wall with Velvet Drapes & Brass Tiebacks
  for (const wx of [-5.2, -2.4, 2.6, 5.4]) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.78, 2.38, 0.2), woodDark);
    frame.position.set(wx, 2.75, -D / 2 + 0.18);
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.48, 2.08), snowGlass);
    pane.position.set(wx, 2.75, -D / 2 + 0.29);
    const archCap = new THREE.Mesh(new THREE.TorusGeometry(0.84, 0.08, 6, 18, Math.PI), creamTrim);
    archCap.position.set(wx, 3.84, -D / 2 + 0.26);
    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.94, 0.16, 0.36), snowSill);
    sill.position.set(wx, 1.56, -D / 2 + 0.26);
    const mullionV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.08, 0.08), creamTrim);
    mullionV.position.set(wx, 2.75, -D / 2 + 0.31);
    const mullionH = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.06, 0.08), creamTrim);
    mullionH.position.set(wx, 2.75, -D / 2 + 0.31);
    const drapeMat = wx < 0 ? velvetRed : velvetGreen;
    for (const s of [-1, 1]) {
      const panel = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.18, 2.55, 8), drapeMat);
      panel.scale.set(1.05, 1, 0.38);
      panel.position.set(wx + s * 0.94, 2.72, -D / 2 + 0.35);
      const tie = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 6, 12), brassMat);
      tie.rotation.x = Math.PI / 2;
      tie.position.set(wx + s * 0.94, 2.15, -D / 2 + 0.37);
      root.add(panel, tie);
    }
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 2.32, 8), brassMat);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(wx, 4.02, -D / 2 + 0.34);
    root.add(frame, pane, archCap, sill, mullionV, mullionH, rod);
  }

  // Opal milk-glass globe pendant lamps (replaces raw MeshBasicMaterial spheres!)
  for (const [lx, lz, drop] of [[-4.0, -0.3, 1.05], [-4.0, 2.3, 0.85], [4.0, -0.8, 1.05], [4.0, 2.2, 0.85]] as const) {
    const lamp = makeOpalPendant(textures, brassMat, drop);
    lamp.position.set(lx, H - 0.16, lz);
    root.add(lamp);
  }

  // Warm brass wall sconces flanking south & north walls
  for (const sx of [-6.4, -1.6, 1.6, 6.4]) {
    const sc = makeBrassSconce(textures, brassMat);
    sc.rotation.y = Math.PI;
    sc.position.set(sx, 2.75, D / 2 - 0.22);
    root.add(sc);
  }

  // ── WEST WING: THE GIFT ATELIER (local x: -8..0) ──
  const flameMeshes: THREE.Mesh[] = [];
  // Main Wrapping Table (exact collider footprint: -3.8, -0.3, 3.4 × 1.65)
  const wTableTop = new THREE.Mesh(new THREE.BoxGeometry(3.4, 0.14, 1.65), woodHoney);
  wTableTop.position.set(-3.8, 0.92, -0.3);
  const wTableLip = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.05, 1.72), brassMat);
  wTableLip.position.set(-3.8, 0.86, -0.3);
  const wTableBase = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.84, 1.35), woodDark);
  wTableBase.position.set(-3.8, 0.42, -0.3);
  const runnerCloth = new THREE.Mesh(new THREE.BoxGeometry(3.16, 0.022, 0.9), velvetRed);
  runnerCloth.position.set(-3.8, 1.0, -0.3);
  const clothTrim = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.018, 0.96), brassMat);
  clothTrim.position.set(-3.8, 0.996, -0.3);
  root.add(wTableTop, wTableLip, wTableBase, clothTrim, runnerCloth);

  // Paper rolls, satin ribbon spools & finished display boxes on wrapping table
  const rollColors = ['#7a1c2b', '#1b4f3e', '#d4a359', '#f3e7d0', '#263e60'];
  rollColors.forEach((col, i) => {
    const roll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.082, 0.082, 0.62, 12),
      new THREE.MeshStandardMaterial({ color: col, roughness: 0.48 })
    );
    roll.rotation.x = Math.PI / 2;
    roll.position.set(-4.95 + i * 0.24, 1.08, -0.78);
    root.add(roll);
  });
  // Ribbon spools standing beside the glass snow globe
  ['#8c1f30', '#d4a359', '#1e4d3c'].forEach((sc, i) => {
    const spool = new THREE.Mesh(
      new THREE.CylinderGeometry(0.058, 0.058, 0.14, 12),
      new THREE.MeshStandardMaterial({ color: sc, roughness: 0.35, metalness: 0.22 })
    );
    spool.position.set(-4.52 + i * 0.17, 1.08, 0.12);
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.02, 12), brassMat);
    flange.position.set(-4.52 + i * 0.17, 1.15, 0.12);
    root.add(spool, flange);
  });
  // Hero miniature wrapped gift & crystal snow globe centerpiece on table
  const sampleGift = makeAtelierGiftBox(0.46, 0.32, 0.4, '#1b4f3e', '#d4a359', brassMat);
  sampleGift.position.set(-2.95, 1.0, -0.2);
  sampleGift.rotation.y = -0.22;
  const sampleGift2 = makeAtelierGiftBox(0.32, 0.22, 0.3, '#781b2a', '#f2e4c8');
  sampleGift2.position.set(-2.55, 1.0, 0.18);
  sampleGift2.rotation.y = 0.32;
  const sampleGlobe = new THREE.Mesh(
    new THREE.SphereGeometry(0.21, 16, 14),
    new THREE.MeshPhysicalMaterial({ color: '#e4f2ff', transparent: true, opacity: 0.56, roughness: 0.08, clearcoat: 1 })
  );
  sampleGlobe.position.set(-3.82, 1.27, -0.22);
  const sampleGlobeBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.16, 16), woodDark);
  sampleGlobeBase.position.set(-3.82, 1.08, -0.22);
  const sampleGlobeRing = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.018, 6, 18), brassMat);
  sampleGlobeRing.rotation.x = Math.PI / 2;
  sampleGlobeRing.position.set(-3.82, 1.15, -0.22);
  const tinyTreeInGlobe = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.18, 8), wreathMat);
  tinyTreeInGlobe.position.set(-3.82, 1.24, -0.22);
  // Warm candle vignette on corner of table
  const tblCandleBase = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.085, 0.04, 12), brassMat);
  tblCandleBase.position.set(-3.18, 1.03, 0.22);
  const tblCandle = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.035, 0.24, 10), creamTrim);
  tblCandle.position.set(-3.18, 1.17, 0.22);
  const tblFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.025, 0.085, 8),
    new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ff9d2e', emissiveIntensity: 3.0 })
  );
  tblFlame.position.set(-3.18, 1.33, 0.22);
  flameMeshes.push(tblFlame);
  addGlowSprite(root, textures, -3.18, 1.35, 0.22, 0.72, 0.36, '#ffbc58');
  root.add(sampleGift, sampleGift2, sampleGlobe, sampleGlobeBase, sampleGlobeRing, tinyTreeInGlobe, tblCandleBase, tblCandle, tblFlame);

  // West Wall Brass-Trimmed Open Display Shelves (exact collider x = -7.55, z = -0.2, length = 6.2)
  const shelfBack = new THREE.Mesh(new THREE.BoxGeometry(0.08, 3.25, 6.25), woodDark);
  shelfBack.position.set(-7.79, 2.0, -0.2);
  root.add(shelfBack);
  for (const sz of [-3.25, -1.72, -0.2, 1.32, 2.85]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.56, 3.25, 0.07), woodDark);
    post.position.set(-7.55, 2.0, sz);
    root.add(post);
  }
  const shelfCornice = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 6.45), brassMat);
  shelfCornice.position.set(-7.52, 3.66, -0.2);
  root.add(shelfCornice);
  for (let row = 0; row < 3; row++) {
    const sy = 1.25 + row * 0.92;
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.08, 6.2), woodHoney);
    shelf.position.set(-7.55, sy, -0.2);
    const lip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 6.22), brassMat);
    lip.position.set(-7.28, sy, -0.2);
    root.add(shelf, lip);
    for (let k = 0; k < 5; k++) {
      const gz = -2.45 + k * 1.12;
      const gbox = makeAtelierGiftBox(
        0.34,
        0.26 + ((row + k) % 2) * 0.12,
        0.38,
        rollColors[(row + k) % rollColors.length],
        k % 2 === 0 ? '#d4a359' : '#f3e7d0',
        brassMat
      );
      gbox.position.set(-7.5, sy + 0.04, gz);
      gbox.rotation.y = (k % 2 === 0 ? 1 : -1) * 0.08;
      root.add(gbox);
    }
  }

  // Scalloped Multi-Tier Atelier Christmas Tree (NW corner -6.4, -3.4)
  const treeX = -6.4;
  const treeZ = -3.4;
  const treeSkirt = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.26, 0.05, 24), velvetRed);
  treeSkirt.position.set(treeX, 0.025, treeZ);
  const skirtTrim = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.03, 6, 28), brassMat);
  skirtTrim.rotation.x = Math.PI / 2;
  skirtTrim.position.set(treeX, 0.04, treeZ);
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 0.58, 10), woodDark);
  trunk.position.set(treeX, 0.29, treeZ);
  root.add(treeSkirt, skirtTrim, trunk);
  const pinePalette = ['#14382c', '#184435', '#123228', '#1c4c3b'];
  const tierSpecs = [
    { y: 1.05, r: 1.18, h: 1.28, lobes: 11 },
    { y: 1.82, r: 0.94, h: 1.14, lobes: 10 },
    { y: 2.52, r: 0.72, h: 1.0, lobes: 9 },
    { y: 3.12, r: 0.48, h: 0.86, lobes: 7 },
  ];
  const warmBulbMat = new THREE.MeshStandardMaterial({
    color: '#fff4c8',
    emissive: '#ffbc52',
    emissiveIntensity: 2.4,
    roughness: 0.16,
  });
  tierSpecs.forEach((tier, tIdx) => {
    const geo = makeScallopedTier(tier.r, tier.h, tier.lobes);
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: pinePalette[tIdx], roughness: 0.86 }));
    mesh.position.set(treeX, tier.y, treeZ);
    mesh.rotation.y = tIdx * 0.48;
    root.add(mesh);
    const count = Math.max(5, Math.round(tier.r * 7));
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + tIdx * 0.7;
      const rad = tier.r * 0.86;
      const oy = tier.y - tier.h * 0.2 + (i % 2) * 0.16;
      const isLight = i % 2 === 0;
      const orb = new THREE.Mesh(
        new THREE.SphereGeometry(isLight ? 0.048 : 0.068, 8, 8),
        isLight ? warmBulbMat : i % 4 === 1 ? berryMat : brassMat
      );
      orb.position.set(treeX + Math.cos(a) * rad, oy, treeZ + Math.sin(a) * rad);
      root.add(orb);
    }
  });
  const starTop = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.22, 0),
    new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#e8b34e', emissiveIntensity: 2.2, metalness: 0.5 })
  );
  starTop.position.set(treeX, 3.72, treeZ);
  addGlowSprite(root, textures, treeX, 3.72, treeZ, 1.35, 0.55, '#ffd878');
  root.add(starTop);
  // Keepsake wrapped gifts around tree base
  const under1 = makeAtelierGiftBox(0.42, 0.28, 0.38, '#781b2a', '#d4a359', brassMat);
  under1.position.set(treeX + 0.65, 0.04, treeZ + 0.68);
  under1.rotation.y = 0.4;
  const under2 = makeAtelierGiftBox(0.36, 0.24, 0.32, '#1b4738', '#f3e7d0');
  under2.position.set(treeX + 0.92, 0.04, treeZ + 0.18);
  under2.rotation.y = -0.35;
  root.add(under1, under2);

  // Sculpted Hearthstone Fireplace on West-South edge (-7.35, y, 3.2)
  const fpBack = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.35, 2.15), stoneMat);
  fpBack.position.set(-7.38, 1.18, 3.2);
  const fpBreast = new THREE.Mesh(new THREE.BoxGeometry(0.82, 2.9, 1.65), stoneMat);
  fpBreast.position.set(-7.52, 3.75, 3.2);
  const fpPlinth = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 2.38), stoneMat);
  fpPlinth.position.set(-7.22, 0.07, 3.2);
  const fpMantel = new THREE.Mesh(new THREE.BoxGeometry(1.28, 0.16, 2.36), woodDark);
  fpMantel.position.set(-7.3, 2.36, 3.2);
  const fpBox = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.92, 1.24),
    new THREE.MeshStandardMaterial({ color: '#1b110d', roughness: 0.95 })
  );
  fpBox.position.set(-6.98, 0.56, 3.2);
  const fpGrate = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.18, 1.28), brassMat);
  fpGrate.position.set(-6.72, 0.24, 3.2);
  const emberBed = new THREE.Mesh(
    new THREE.BoxGeometry(0.32, 0.12, 0.95),
    new THREE.MeshStandardMaterial({ color: '#451408', emissive: '#e84c14', emissiveIntensity: 1.75, roughness: 0.9 })
  );
  emberBed.position.set(-6.88, 0.22, 3.2);
  for (const rz of [-0.3, 0.3]) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.68, 8), woodWalnut);
    log.rotation.x = Math.PI / 2;
    log.rotation.z = rz;
    log.position.set(-6.86, 0.32, 3.2);
    root.add(log);
  }
  const fpFlameCore = new THREE.Mesh(
    new THREE.ConeGeometry(0.24, 0.56, 10),
    new THREE.MeshStandardMaterial({ color: '#fff0b2', emissive: '#ff9624', emissiveIntensity: 2.6, transparent: true, opacity: 0.92 })
  );
  fpFlameCore.position.set(-6.82, 0.58, 3.2);
  const fpFlameSide = new THREE.Mesh(
    new THREE.ConeGeometry(0.16, 0.4, 8),
    new THREE.MeshStandardMaterial({ color: '#ffd978', emissive: '#e85b18', emissiveIntensity: 2.4, transparent: true, opacity: 0.88 })
  );
  fpFlameSide.position.set(-6.82, 0.5, 3.45);
  flameMeshes.push(fpFlameCore, fpFlameSide);
  addGlowSprite(root, textures, -6.72, 0.68, 3.2, 2.35, 0.52, '#ffa442');
  // Garland, mini stockings & framed holiday painting above mantel
  const fpGarland = makeGarlandSwag(2.1, 0.2, wreathMat, berryMat, 5);
  fpGarland.rotation.y = Math.PI / 2;
  fpGarland.position.set(-6.64, 2.36, 3.2);
  for (let i = 0; i < 3; i++) {
    const sz = 2.66 + i * 0.54;
    const sock = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.34, 0.16), i % 2 === 0 ? velvetRed : velvetGreen);
    sock.position.set(-6.62, 2.02, sz);
    const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.09, 0.18), creamTrim);
    cuff.position.set(-6.62, 2.18, sz);
    root.add(sock, cuff);
  }
  if (textures?.hearthPainting) {
    const fpFrame = new THREE.Mesh(new THREE.BoxGeometry(0.09, 1.02, 1.44), brassMat);
    fpFrame.position.set(-7.08, 3.28, 3.2);
    const fpArt = new THREE.Mesh(
      new THREE.PlaneGeometry(1.28, 0.86),
      new THREE.MeshStandardMaterial({ map: textures.hearthPainting, roughness: 0.48 })
    );
    fpArt.rotation.y = Math.PI / 2;
    fpArt.position.set(-7.02, 3.28, 3.2);
    root.add(fpFrame, fpArt);
  }
  root.add(fpBack, fpBreast, fpPlinth, fpMantel, fpBox, fpGrate, emberBed, fpFlameCore, fpFlameSide, fpGarland);

  // ── EAST WING: EVERMORE POST OFFICE WING (local x: 0..+8) ──
  // Post Teller Counter (exact collider footprint: 4.4, y, -1.2, 1.3 × 4.4)
  const pCounter = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.02, 4.4), woodHoney);
  pCounter.position.set(4.4, 0.51, -1.2);
  const pCounterTop = new THREE.Mesh(new THREE.BoxGeometry(1.48, 0.12, 4.6), woodDark);
  pCounterTop.position.set(4.4, 1.06, -1.2);
  const pCounterTrim = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.06, 4.62), brassMat);
  pCounterTrim.position.set(3.66, 1.06, -1.2);
  const pFootRail = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 4.2, 8), brassMat);
  pFootRail.rotation.x = Math.PI / 2;
  pFootRail.position.set(3.58, 0.22, -1.2);
  // Brass teller grille posts flanking customer pass-through
  for (const gz of [-3.1, -2.5, 0.1, 0.7]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.74, 8), brassMat);
    post.position.set(3.78, 1.48, gz);
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.044, 8, 8), brassMat);
    fin.position.set(3.78, 1.88, gz);
    root.add(post, fin);
  }
  for (const bz of [-2.8, 0.4]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.05, 0.68), brassMat);
    bar.position.set(3.78, 1.82, bz);
    root.add(bar);
  }
  // Brass Balance Scales on counter
  const scaleBase = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 0.08, 12), brassMat);
  scaleBase.position.set(4.4, 1.16, -0.35);
  const scaleStem = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), brassMat);
  scaleStem.position.set(4.4, 1.38, -0.35);
  const scaleArm = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.56), brassMat);
  scaleArm.position.set(4.4, 1.56, -0.35);
  const panL = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.04, 12), brassMat);
  panL.position.set(4.4, 1.32, -0.62);
  const panR = panL.clone();
  panR.position.z = -0.08;
  // Emerald banker's lamp & wax seal stamp station on counter
  const stampPad = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.15, 0.05, 14), velvetRed);
  stampPad.position.set(4.4, 1.15, -2.05);
  const bLampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.11, 0.04, 12), brassMat);
  bLampBase.position.set(4.52, 1.15, -1.25);
  const bLampStem = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.28, 8), brassMat);
  bLampStem.position.set(4.52, 1.3, -1.25);
  const bLampShade = new THREE.Mesh(
    new THREE.BoxGeometry(0.26, 0.12, 0.34),
    new THREE.MeshStandardMaterial({ color: '#1b6e4e', emissive: '#2ca970', emissiveIntensity: 0.9, roughness: 0.22 })
  );
  bLampShade.position.set(4.44, 1.46, -1.25);
  addGlowSprite(root, textures, 4.44, 1.38, -1.25, 1.25, 0.32, '#ffd884');
  root.add(pCounter, pCounterTop, pCounterTrim, pFootRail, scaleBase, scaleStem, scaleArm, panL, panR, stampPad, bLampBase, bLampStem, bLampShade);

  // Open-Front Mahogany Pigeonhole Sorting Cubby Wall (East wall x = 7.55, z = -0.6)
  const cubbyBack = new THREE.Mesh(new THREE.BoxGeometry(0.1, 3.2, 6.2), woodDark);
  cubbyBack.position.set(7.76, 1.65, -0.6);
  const cubbyCornice = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.14, 6.38), brassMat);
  cubbyCornice.position.set(7.48, 3.3, -0.6);
  root.add(cubbyBack, cubbyCornice);
  for (let r = 0; r <= 4; r++) {
    const shelf = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.06, 6.22), woodDark);
    shelf.position.set(7.5, 0.56 + r * 0.64, -0.6);
    root.add(shelf);
  }
  for (let c = 0; c <= 6; c++) {
    const div = new THREE.Mesh(new THREE.BoxGeometry(0.54, 2.6, 0.05), woodDark);
    div.position.set(7.5, 1.84, -3.65 + c * 1.02);
    root.add(div);
  }
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 6; c++) {
      const env = new THREE.Mesh(
        new THREE.BoxGeometry(0.32, 0.18 + ((r + c) % 2) * 0.06, 0.42),
        new THREE.MeshStandardMaterial({ color: (r + c) % 3 === 0 ? '#f3e7d0' : (r + c) % 3 === 1 ? '#8c2836' : '#c9a672', roughness: 0.78 })
      );
      env.position.set(7.44, 0.72 + r * 0.64, -3.14 + c * 1.02);
      env.rotation.y = ((r + c) % 2 === 0 ? 1 : -1) * 0.08;
      root.add(env);
    }
  }

  // Personal Parcel Pickup Shelf (exact collider footprint: 5.4, y, 3.2, 2.6 × 1.15)
  const pickupShelf = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.95, 1.15), woodHoney);
  pickupShelf.position.set(5.4, 0.475, 3.2);
  const pickupTop = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.08, 1.24), woodDark);
  pickupTop.position.set(5.4, 0.97, 3.2);
  for (let i = 0; i < 4; i++) {
    const pkg = makeAtelierGiftBox(
      0.44,
      0.34 + (i % 2) * 0.12,
      0.42,
      rollColors[i % rollColors.length],
      i % 2 === 0 ? '#d4a359' : '#f3e7d0',
      brassMat
    );
    pkg.position.set(4.52 + i * 0.58, 1.01, 3.2);
    pkg.rotation.y = ((i % 2 === 0 ? 1 : -1) * 0.12);
    root.add(pkg);
  }
  root.add(pickupShelf, pickupTop);

  // Creator Gift Desk (exact collider footprint: 1.8, y, -3.4, 2.0 × 1.0)
  const cDesk = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.84, 1.0), woodDark);
  cDesk.position.set(1.8, 0.42, -3.4);
  const cDeskTop = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.08, 1.1), woodHoney);
  cDeskTop.position.set(1.8, 0.86, -3.4);
  const cLedger = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 0.5), creamTrim);
  cLedger.position.set(1.62, 0.93, -3.4);
  const inkPot = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 0.09, 10), new THREE.MeshStandardMaterial({ color: '#1b2838', roughness: 0.25 }));
  inkPot.position.set(2.14, 0.94, -3.28);
  const quill = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.014, 0.34, 6), creamTrim);
  quill.position.set(2.18, 1.09, -3.28);
  quill.rotation.z = -0.35;
  const cCandleHolder = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.08, 0.035, 10), brassMat);
  cCandleHolder.position.set(2.45, 0.92, -3.46);
  const cCandle = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.048, 0.24, 10), creamTrim);
  cCandle.position.set(2.45, 1.05, -3.46);
  const cFlame = new THREE.Mesh(
    new THREE.ConeGeometry(0.035, 0.11, 8),
    new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffaa38', emissiveIntensity: 2.8 })
  );
  cFlame.position.set(2.45, 1.22, -3.46);
  flameMeshes.push(cFlame);
  addGlowSprite(root, textures, 2.45, 1.24, -3.46, 0.85, 0.38, '#ffbe62');
  root.add(cDesk, cDeskTop, cLedger, inkPot, quill, cCandleHolder, cCandle, cFlame);

  // Holiday Wreaths & Framed Stamp Chart accenting South Wall
  const wreathW = makeWreath(wreathMat, berryMat, brassMat, 0.44);
  wreathW.rotation.y = Math.PI;
  wreathW.position.set(-4.0, 2.85, D / 2 - 0.24);
  const wreathE = makeWreath(wreathMat, berryMat, brassMat, 0.44);
  wreathE.rotation.y = Math.PI;
  wreathE.position.set(4.0, 2.85, D / 2 - 0.24);
  root.add(wreathW, wreathE);
  if (textures?.postStampChart) {
    const chFrame = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.12, 0.07), brassMat);
    chFrame.position.set(5.4, 2.65, D / 2 - 0.22);
    const chArt = new THREE.Mesh(
      new THREE.PlaneGeometry(1.4, 0.96),
      new THREE.MeshStandardMaterial({ map: textures.postStampChart, roughness: 0.56 })
    );
    chArt.rotation.y = Math.PI;
    chArt.position.set(5.4, 2.65, D / 2 - 0.26);
    root.add(chFrame, chArt);
  }

  // Exit Archway Door back to Village Post Office Lane (local x = 0, z = +4.82)
  const exitDoor = new THREE.Mesh(new THREE.BoxGeometry(1.85, 2.85, 0.18), velvetRed);
  exitDoor.position.set(0, 1.425, D / 2 - 0.18);
  const exitFrame = new THREE.Mesh(new THREE.BoxGeometry(2.18, 3.08, 0.24), brassMat);
  exitFrame.position.set(0, 1.54, D / 2 - 0.22);
  const exitKnob = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 10), brassMat);
  exitKnob.position.set(0.68, 1.25, D / 2 - 0.34);
  const exitGarland = makeGarlandSwag(2.35, 0.22, wreathMat, berryMat, 5);
  exitGarland.rotation.y = Math.PI;
  exitGarland.position.set(0, 3.16, D / 2 - 0.32);
  root.add(exitFrame, exitDoor, exitKnob, exitGarland);

  // Rich Hearth-Standard Lighting Balance: Warm amber pendants + fireplace bounce + cool north-window twilight fill
  const lightW = new THREE.PointLight('#ffcc7a', 15.5, 14, 1.55);
  lightW.position.set(-4.0, 3.3, 0.2);
  const fpBounce = new THREE.PointLight('#ff9a3c', 9.5, 9.5, 1.6);
  fpBounce.position.set(-6.0, 1.1, 3.2);
  const lightE = new THREE.PointLight('#ffd28c', 14.5, 14, 1.55);
  lightE.position.set(4.0, 3.3, 0.2);
  const moonFill = new THREE.PointLight('#8db4e0', 8.8, 12, 1.65);
  moonFill.position.set(0, 2.6, -3.6);
  const fillLight = new THREE.HemisphereLight('#ffe9ca', '#2f1b16', 0.72);
  root.add(lightW, fpBounce, lightE, moonFill, fillLight);

  return {
    root,
    origin: GIFT_ATELIER_ORIGIN,
    setActive(active: boolean) {
      root.visible = active;
    },
    update(elapsed: number) {
      if (!root.visible) return;
      flameMeshes.forEach((fm, idx) => {
        fm.scale.y = 0.9 + Math.sin(elapsed * 8.2 + idx * 1.9) * 0.14;
        fm.scale.x = 0.96 + Math.cos(elapsed * 6.5 + idx * 1.3) * 0.05;
      });
      fpBounce.intensity = 9.0 + Math.sin(elapsed * 7.3) * 0.9;
      starTop.rotation.y = elapsed * 0.75;
    },
    dispose() {
      root.traverse((obj) => {
        if (obj instanceof THREE.Mesh) {
          obj.geometry?.dispose();
          if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
          else obj.material?.dispose();
        }
      });
    },
  };
}
