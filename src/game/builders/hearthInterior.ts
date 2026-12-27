import * as THREE from 'three';
import { TextureBundle } from '../textures';
import { DressingMats, makeGarlandSwag } from './interiorDressing';

/**
 * Flagship Victorian Alpine Residential Cottage Interior — THE HEARTH
 *
 * Local coordinates inside `the_hearth` (`width: 8.2, depth: 7.2, height: 4.3`, `doorSide: 'east'`):
 * - Inner wall faces: west x=-3.68, east x=+3.68, north z=-3.18, south z=+3.18
 * - Floor plank top surface: FLOOR_Y = 0.115 (over existing base slab top 0.10)
 * - Existing colliders preserved 1:1:
 *   - hearth_fireplace: x -1.8..+1.8, z +2.0..+3.5
 *   - hearth_sofa_n:    x -1.05..+1.05, z -1.55..-0.65
 *   - hearth_sofa_w:    x -2.35..-1.50, z -1.15..+0.65
 *   - hearth_table:     x -0.65..+0.65, z -0.15..+0.65
 * - Existing doorway clear swing zone: east x 2.75..3.9, z -1.25..+1.25
 * - Existing interactables preserved 1:1:
 *   - i_hearth_radio:     (-2.8, 1.0, -2.3)
 *   - i_hearth_fireplace: (0, 1.0, 1.3)
 *   - i_table_hearth:     (0, 0.567, 0.25) (center kept clear for player-placed cups!)
 *   - i_hearth_room:      (2.2, 1.0, 0)
 */

const FLOOR_Y = 0.115;
const RUG_TOP_Y = FLOOR_Y + 0.022;

function addSoftGlow(
  parent: THREE.Object3D,
  textures: TextureBundle,
  x: number,
  y: number,
  z: number,
  scale: number,
  opacity: number,
  color: string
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

function makeBrassCandlestick(textures: TextureBundle, brassMat: THREE.MeshStandardMaterial, waxH = 0.2): THREE.Group {
  const cg = new THREE.Group();
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.068, 0.0),
    new THREE.Vector2(0.066, 0.016),
    new THREE.Vector2(0.044, 0.028),
    new THREE.Vector2(0.02, 0.045),
    new THREE.Vector2(0.028, 0.075),
    new THREE.Vector2(0.016, 0.1),
    new THREE.Vector2(0.036, 0.115),
    new THREE.Vector2(0.038, 0.128),
    new THREE.Vector2(0.026, 0.128),
  ];
  const holder = new THREE.Mesh(new THREE.LatheGeometry(pts, 14), brassMat);
  const wax = new THREE.Mesh(
    new THREE.CylinderGeometry(0.015, 0.02, waxH, 10),
    new THREE.MeshStandardMaterial({ color: '#f6ead2', roughness: 0.52 })
  );
  wax.position.y = 0.12 + waxH / 2;
  const wick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.002, 0.002, 0.018, 5),
    new THREE.MeshStandardMaterial({ color: '#221814', roughness: 0.9 })
  );
  wick.position.y = 0.12 + waxH + 0.008;
  const flame = new THREE.Mesh(
    new THREE.ConeGeometry(0.015, 0.056, 8),
    new THREE.MeshStandardMaterial({ color: '#fff6cc', emissive: '#ff9d2e', emissiveIntensity: 3.1, roughness: 0.2 })
  );
  flame.position.y = 0.12 + waxH + 0.04;
  cg.add(holder, wax, wick, flame);
  addSoftGlow(cg, textures, 0, 0.12 + waxH + 0.042, 0, 0.5, 0.34, '#ffbe5c');
  return cg;
}

function makeTurnedFoot(height: number, topR: number, mat: THREE.MeshStandardMaterial): THREE.Mesh {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(topR * 0.62, 0.0),
    new THREE.Vector2(topR * 0.72, height * 0.22),
    new THREE.Vector2(topR * 1.05, height * 0.52),
    new THREE.Vector2(topR * 0.78, height * 0.8),
    new THREE.Vector2(topR * 0.92, height),
    new THREE.Vector2(0.0, height),
  ];
  return new THREE.Mesh(new THREE.LatheGeometry(pts, 12), mat);
}

/** Sculpted knit Christmas stocking with angled foot, rounded toe & fluffy ivory cuff */
function makeStocking(bodyColor: string, heelColor: string, trimMat: THREE.MeshStandardMaterial): THREE.Group {
  const sg = new THREE.Group();
  const wool = new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.92 });
  const accent = new THREE.MeshStandardMaterial({ color: heelColor, roughness: 0.9 });
  const shape = new THREE.Shape();
  shape.moveTo(-0.072, 0);
  shape.lineTo(0.072, 0);
  shape.lineTo(0.072, -0.22);
  shape.quadraticCurveTo(0.075, -0.29, 0.02, -0.32);
  shape.lineTo(-0.11, -0.38);
  shape.quadraticCurveTo(-0.165, -0.4, -0.17, -0.34);
  shape.quadraticCurveTo(-0.17, -0.29, -0.11, -0.27);
  shape.lineTo(-0.072, -0.22);
  shape.closePath();
  const body = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shape, { depth: 0.042, bevelEnabled: true, bevelThickness: 0.014, bevelSize: 0.012, bevelSegments: 3 }),
    wool
  );
  body.position.z = -0.021;
  const cuff = new THREE.Mesh(new THREE.BoxGeometry(0.185, 0.088, 0.095), trimMat);
  cuff.position.set(0, -0.02, 0);
  const toe = new THREE.Mesh(new THREE.SphereGeometry(0.056, 10, 8), accent);
  toe.scale.set(1.05, 0.9, 0.72);
  toe.position.set(-0.132, -0.335, 0.0);
  const heel = new THREE.Mesh(new THREE.SphereGeometry(0.046, 10, 8), accent);
  heel.scale.set(0.95, 0.95, 0.74);
  heel.position.set(0.046, -0.275, 0.0);
  const loop = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.006, 6, 10), new THREE.MeshStandardMaterial({ color: '#c89e57', metalness: 0.85, roughness: 0.25 }));
  loop.position.set(0.06, 0.03, 0);
  sg.add(body, cuff, toe, heel, loop);
  return sg;
}

/** Pleated velvet drapes with curved folds, brass rod, finials, tiebacks & scalloped valance */
function makePleatedCurtains(
  width: number,
  height: number,
  velvetColor: string,
  brassMat: THREE.MeshStandardMaterial
): THREE.Group {
  const cg = new THREE.Group();
  const velvetMat = new THREE.MeshStandardMaterial({ color: velvetColor, roughness: 0.9, metalness: 0.02 });
  const rodY = height / 2 + 0.14;
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, width + 0.78, 10), brassMat);
  rod.rotation.z = Math.PI / 2;
  rod.position.set(0, rodY, 0.07);
  cg.add(rod);
  for (const s of [-1, 1]) {
    const fin = new THREE.Mesh(new THREE.SphereGeometry(0.052, 10, 10), brassMat);
    fin.scale.set(1.25, 0.88, 0.88);
    fin.position.set(s * (width / 2 + 0.42), rodY, 0.07);
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.1), brassMat);
    bracket.position.set(s * (width / 2 + 0.22), rodY, 0.02);
    cg.add(fin, bracket);

    for (let f = 0; f < 4; f++) {
      const fx = s * (width / 2 + 0.04 + f * 0.088);
      const wave = f % 2 === 0 ? 0.075 : 0.042;
      const pleat = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.086, height, 10), velvetMat);
      pleat.scale.set(0.85, 1, 0.68);
      pleat.position.set(fx, 0.02, wave);
      pleat.rotation.z = s * (f - 1.5) * 0.018;
      cg.add(pleat);
    }
    const tie = new THREE.Mesh(new THREE.TorusGeometry(0.145, 0.018, 8, 14), brassMat);
    tie.rotation.x = Math.PI / 2;
    tie.scale.set(1.35, 0.72, 1);
    tie.position.set(s * (width / 2 + 0.18), -height * 0.14, 0.068);
    cg.add(tie);
  }
  const valShape = new THREE.Shape();
  const vw = width / 2 + 0.36;
  valShape.moveTo(-vw, 0.12);
  valShape.lineTo(vw, 0.12);
  valShape.lineTo(vw, -0.14);
  valShape.quadraticCurveTo(0, -0.02, -vw, -0.14);
  valShape.closePath();
  const valance = new THREE.Mesh(
    new THREE.ExtrudeGeometry(valShape, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.012, bevelSize: 0.01, bevelSegments: 2 }),
    velvetMat
  );
  valance.position.set(0, rodY - 0.12, 0.09);
  cg.add(valance);
  return cg;
}

/** Architectural recessed mullioned Alpine cottage window with deep sill & twilight glass */
function makeCottageWindow(
  width: number,
  height: number,
  arched: boolean,
  textures: TextureBundle,
  walnutMat: THREE.MeshStandardMaterial,
  creamMat: THREE.MeshStandardMaterial,
  brassMat: THREE.MeshStandardMaterial
): THREE.Group {
  const wg = new THREE.Group();
  const frameDepth = 0.22;
  const glassMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    map: textures.parlorWindow,
    emissive: new THREE.Color('#6a92c4'),
    emissiveMap: textures.parlorWindow,
    emissiveIntensity: 0.85,
    roughness: 0.14,
    metalness: 0.08,
  });
  const pane = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.16, height - 0.16), glassMat);
  pane.position.z = 0.02;
  wg.add(pane);

  const jambW = 0.11;
  for (const s of [-1, 1]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(jambW, height + 0.06, frameDepth), walnutMat);
    jamb.position.set(s * (width / 2 - jambW * 0.18), 0, frameDepth * 0.42);
    wg.add(jamb);
  }
  const head = new THREE.Mesh(new THREE.BoxGeometry(width + 0.2, 0.14, frameDepth + 0.04), walnutMat);
  head.position.set(0, height / 2 + 0.04, frameDepth * 0.42);
  const sill = new THREE.Mesh(new THREE.BoxGeometry(width + 0.34, 0.11, frameDepth + 0.22), walnutMat);
  sill.position.set(0, -height / 2 - 0.03, frameDepth * 0.56);
  const apron = new THREE.Mesh(new THREE.BoxGeometry(width + 0.14, 0.1, 0.08), walnutMat);
  apron.position.set(0, -height / 2 - 0.13, frameDepth * 0.18);
  wg.add(head, sill, apron);

  const muntinV = new THREE.Mesh(new THREE.BoxGeometry(0.048, height - 0.12, 0.05), creamMat);
  muntinV.position.z = 0.06;
  wg.add(muntinV);
  if (width > 1.7) {
    for (const mx of [-width * 0.24, width * 0.24]) {
      const mv = new THREE.Mesh(new THREE.BoxGeometry(0.036, height - 0.12, 0.045), creamMat);
      mv.position.set(mx, 0, 0.058);
      wg.add(mv);
    }
  }
  for (const my of [-height * 0.18, height * 0.18]) {
    const mh = new THREE.Mesh(new THREE.BoxGeometry(width - 0.12, 0.038, 0.048), creamMat);
    mh.position.set(0, my, 0.06);
    wg.add(mh);
  }
  if (arched) {
    const archTrim = new THREE.Mesh(new THREE.TorusGeometry(width / 2 + 0.02, 0.068, 8, 22, Math.PI), walnutMat);
    archTrim.position.set(0, height / 2 - 0.02, frameDepth * 0.42);
    const keystone = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.12), brassMat);
    keystone.position.set(0, height / 2 + width / 2 + 0.01, frameDepth * 0.48);
    wg.add(archTrim, keystone);
    for (const ang of [Math.PI * 0.25, Math.PI * 0.5, Math.PI * 0.75]) {
      const spk = new THREE.Mesh(new THREE.BoxGeometry(width * 0.48, 0.028, 0.036), creamMat);
      spk.position.set(Math.cos(ang) * width * 0.24, height / 2 + Math.sin(ang) * width * 0.24, 0.055);
      spk.rotation.z = ang;
      wg.add(spk);
    }
  }
  const latch = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.09, 0.045), brassMat);
  latch.position.set(0, -height * 0.06, 0.09);
  wg.add(latch);
  return wg;
}

/** Framed Victorian wrought-iron & brass wall sconce with glowing glass tulip */
function makeWallSconce(textures: TextureBundle, brassMat: THREE.MeshStandardMaterial, ironMat: THREE.MeshStandardMaterial): THREE.Group {
  const sg = new THREE.Group();
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.03, 12), brassMat);
  plate.rotation.x = Math.PI / 2;
  const arm = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 0, 0.01),
        new THREE.Vector3(0, -0.06, 0.11),
        new THREE.Vector3(0, 0.04, 0.19),
      ]),
      10,
      0.012,
      6,
      false
    ),
    ironMat
  );
  const shade = new THREE.Mesh(
    new THREE.ConeGeometry(0.09, 0.13, 12, 1, true),
    new THREE.MeshStandardMaterial({
      color: '#fff2d0',
      emissive: '#ffb658',
      emissiveIntensity: 1.4,
      roughness: 0.35,
      side: THREE.DoubleSide,
    })
  );
  shade.position.set(0, 0.12, 0.19);
  shade.rotation.x = Math.PI;
  sg.add(plate, arm, shade);
  addSoftGlow(sg, textures, 0, 0.11, 0.2, 0.8, 0.3, '#ffc266');
  return sg;
}

/** Refined heirloom gift box with matte wrap, satin ribbon, multi-loop bow & parchment tag */
function makeStorybookGift(w: number, h: number, d: number, wrapColor: string, ribbonColor: string): THREE.Group {
  const g = new THREE.Group();
  const wrapMat = new THREE.MeshStandardMaterial({ color: wrapColor, roughness: 0.78 });
  const ribMat = new THREE.MeshStandardMaterial({ color: ribbonColor, roughness: 0.32, metalness: 0.35 });
  const box = new THREE.Mesh(new THREE.BoxGeometry(w, h - 0.04, d), wrapMat);
  box.position.y = (h - 0.04) / 2;
  const lid = new THREE.Mesh(new THREE.BoxGeometry(w + 0.024, 0.06, d + 0.024), wrapMat);
  lid.position.y = h - 0.03;
  const rx = new THREE.Mesh(new THREE.BoxGeometry(w + 0.034, h + 0.01, Math.min(w, d) * 0.14), ribMat);
  rx.position.y = h / 2;
  const rz = new THREE.Mesh(new THREE.BoxGeometry(Math.min(w, d) * 0.14, h + 0.01, d + 0.034), ribMat);
  rz.position.y = h / 2;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const lp = new THREE.Mesh(new THREE.TorusGeometry(Math.min(w, d) * 0.12, 0.018, 6, 12), ribMat);
    lp.position.set(Math.cos(a) * Math.min(w, d) * 0.09, h + 0.028, Math.sin(a) * Math.min(w, d) * 0.09);
    lp.rotation.y = -a;
    lp.rotation.x = 0.52;
    g.add(lp);
  }
  const knot = new THREE.Mesh(new THREE.SphereGeometry(Math.min(w, d) * 0.055, 8, 8), ribMat);
  knot.position.y = h + 0.022;
  const tag = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.008, 0.05), new THREE.MeshStandardMaterial({ color: '#f3e7cf', roughness: 0.85 }));
  tag.position.set(w * 0.24, h + 0.008, d * 0.22);
  tag.rotation.y = 0.4;
  g.add(box, lid, rx, rz, knot, tag);
  return g;
}

/** Multi-part Chesterfield velvet sofa with turned walnut feet, rolled arms & tufted cushions */
function makeChesterfieldSofa(
  width: number,
  depth: number,
  cushionCount: number,
  velvetColor: string,
  walnutMat: THREE.MeshStandardMaterial,
  brassMat: THREE.MeshStandardMaterial
): THREE.Group {
  const sg = new THREE.Group();
  const velvet = new THREE.MeshStandardMaterial({ color: velvetColor, roughness: 0.88, metalness: 0.02 });
  const velvetDark = new THREE.MeshStandardMaterial({
    color: new THREE.Color(velvetColor).multiplyScalar(0.76),
    roughness: 0.92,
  });

  const footH = 0.1;
  const fOffX = width / 2 - 0.14;
  const fOffZ = depth / 2 - 0.14;
  for (const fx of [-fOffX, fOffX]) {
    for (const fz of [-fOffZ, fOffZ]) {
      const foot = makeTurnedFoot(footH, 0.048, walnutMat);
      foot.position.set(fx, 0, fz);
      sg.add(foot);
    }
  }
  const apron = new THREE.Mesh(new THREE.BoxGeometry(width - 0.08, 0.09, depth - 0.06), walnutMat);
  apron.position.y = footH + 0.045;
  sg.add(apron);

  const deckH = 0.14;
  const deck = new THREE.Mesh(new THREE.BoxGeometry(width - 0.1, deckH, depth - 0.08), velvetDark);
  deck.position.y = footH + 0.09 + deckH / 2;
  sg.add(deck);

  const armW = 0.21;
  const innerW = width - armW * 2;
  const cw = innerW / cushionCount - 0.025;
  const cShape = new THREE.Shape();
  cShape.moveTo(-cw / 2 + 0.03, -depth * 0.34);
  cShape.lineTo(cw / 2 - 0.03, -depth * 0.34);
  cShape.quadraticCurveTo(cw / 2, -depth * 0.34, cw / 2, -depth * 0.3);
  cShape.lineTo(cw / 2, depth * 0.34);
  cShape.quadraticCurveTo(cw / 2, depth * 0.38, cw / 2 - 0.03, depth * 0.38);
  cShape.lineTo(-cw / 2 + 0.03, depth * 0.38);
  cShape.quadraticCurveTo(-cw / 2, depth * 0.38, -cw / 2, depth * 0.34);
  cShape.lineTo(-cw / 2, -depth * 0.3);
  cShape.quadraticCurveTo(-cw / 2, -depth * 0.34, -cw / 2 + 0.03, -depth * 0.34);
  const cGeo = new THREE.ExtrudeGeometry(cShape, {
    depth: 0.105,
    bevelEnabled: true,
    bevelThickness: 0.032,
    bevelSize: 0.022,
    bevelSegments: 3,
  });
  cGeo.rotateX(Math.PI / 2);
  for (let i = 0; i < cushionCount; i++) {
    const cx = -innerW / 2 + (i + 0.5) * (innerW / cushionCount);
    const cush = new THREE.Mesh(cGeo, velvet);
    cush.position.set(cx, footH + 0.365, 0.06);
    sg.add(cush);
  }

  const backH = 0.52;
  const back = new THREE.Mesh(new THREE.BoxGeometry(width - 0.08, backH, 0.2), velvet);
  back.position.set(0, footH + 0.22 + backH / 2, -depth / 2 + 0.12);
  back.rotation.x = -0.07;
  const crest = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, width - 0.04, 12), velvet);
  crest.rotation.z = Math.PI / 2;
  crest.position.set(0, footH + 0.22 + backH, -depth / 2 + 0.1);
  for (let r = 0; r < 2; r++) {
    const count = cushionCount * 2;
    for (let i = 0; i < count; i++) {
      const bx = -innerW * 0.44 + (i / (count - 1)) * (innerW * 0.88);
      const btn = new THREE.Mesh(new THREE.SphereGeometry(0.014, 6, 6), brassMat);
      btn.position.set(bx + (r === 1 ? 0.06 : 0), footH + 0.46 + r * 0.17, -depth / 2 + 0.228);
      sg.add(btn);
    }
  }
  sg.add(back, crest);

  for (const s of [-1, 1]) {
    const ax = s * (width / 2 - armW / 2);
    const armBody = new THREE.Mesh(new THREE.BoxGeometry(armW * 0.82, 0.34, depth - 0.12), velvet);
    armBody.position.set(ax, footH + 0.35, 0.02);
    const scroll = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, depth - 0.1, 12), velvet);
    scroll.rotation.x = Math.PI / 2;
    scroll.position.set(ax + s * 0.025, footH + 0.54, 0.02);
    const studBar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.28, 6), brassMat);
    studBar.position.set(ax, footH + 0.34, depth / 2 - 0.03);
    sg.add(armBody, scroll, studBar);
  }
  return sg;
}

function makePillow(mat: THREE.Material, w = 0.34, h = 0.32): THREE.Mesh {
  const p = new THREE.Mesh(new THREE.SphereGeometry(0.5, 14, 12), mat);
  p.scale.set(w, h, 0.13);
  return p;
}

/** Built-in Victorian dark-walnut floor-to-ceiling library bookcase */
function makeBuiltInBookcase(
  textures: TextureBundle,
  walnutMat: THREE.MeshStandardMaterial,
  darkWoodMat: THREE.MeshStandardMaterial,
  brassMat: THREE.MeshStandardMaterial
): THREE.Group {
  const bg = new THREE.Group();
  const caseW = 2.18;
  const caseD = 0.42;
  const caseH = 3.22;

  const back = new THREE.Mesh(new THREE.BoxGeometry(caseW, caseH, 0.05), darkWoodMat);
  back.position.set(0, caseH / 2, -caseD / 2 + 0.025);
  const plinth = new THREE.Mesh(new THREE.BoxGeometry(caseW + 0.1, 0.16, caseD + 0.06), darkWoodMat);
  plinth.position.set(0, 0.08, 0.02);
  const credenza = new THREE.Mesh(new THREE.BoxGeometry(caseW, 0.62, caseD + 0.02), walnutMat);
  credenza.position.set(0, 0.47, 0.01);
  for (const dx of [-0.68, 0, 0.68]) {
    const door = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.44, 0.03), darkWoodMat);
    door.position.set(dx, 0.47, caseD / 2 + 0.025);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 8), brassMat);
    knob.position.set(dx + (dx < 0 ? 0.2 : -0.2), 0.48, caseD / 2 + 0.055);
    bg.add(door, knob);
  }
  const counterLedge = new THREE.Mesh(new THREE.BoxGeometry(caseW + 0.12, 0.06, caseD + 0.08), darkWoodMat);
  counterLedge.position.set(0, 0.81, 0.03);
  bg.add(back, plinth, credenza, counterLedge);

  for (const sx of [-caseW / 2 + 0.04, 0, caseW / 2 - 0.04]) {
    const div = new THREE.Mesh(new THREE.BoxGeometry(0.075, caseH - 0.82, caseD), walnutMat);
    div.position.set(sx, 0.82 + (caseH - 0.82) / 2, 0);
    const pil = new THREE.Mesh(new THREE.BoxGeometry(0.11, caseH - 0.84, 0.055), darkWoodMat);
    pil.position.set(sx, 0.82 + (caseH - 0.82) / 2, caseD / 2 + 0.02);
    bg.add(div, pil);
  }
  const crown1 = new THREE.Mesh(new THREE.BoxGeometry(caseW + 0.12, 0.09, caseD + 0.08), walnutMat);
  crown1.position.set(0, caseH + 0.03, 0.03);
  const crown2 = new THREE.Mesh(new THREE.BoxGeometry(caseW + 0.22, 0.09, caseD + 0.14), darkWoodMat);
  crown2.position.set(0, caseH + 0.12, 0.06);
  bg.add(crown1, crown2);

  const shelfYs = [1.32, 1.84, 2.36, 2.86];
  const shelfBases = [0.84, 1.35, 1.87, 2.39, 2.885];
  const bookPalette = ['#5e1a26', '#1e4235', '#273a52', '#8f5a2e', '#6f2e28', '#3c2e26', '#b89b6e', '#4c2638'];
  let bSeed = 17;
  const pseudo = () => {
    bSeed = (bSeed * 16807) % 2147483647;
    return (bSeed - 1) / 2147483646;
  };
  shelfYs.forEach((sy) => {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(caseW - 0.06, 0.048, caseD - 0.02), walnutMat);
    sh.position.set(0, sy, 0);
    bg.add(sh);
  });
  shelfBases.forEach((baseY, row) => {
    for (const bay of [-1, 1]) {
      const bayCenter = bay * 0.54;
      let cursorX = bayCenter - 0.43;
      const bayEnd = bayCenter + 0.38;
      if ((row === 1 && bay === 1) || (row === 2 && bay === -1)) {
        const stand = makeTurnedFoot(0.11, 0.065, brassMat);
        stand.position.set(bayCenter + 0.2, baseY, 0.04);
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.13, 0.011, 6, 16, Math.PI * 1.15), brassMat);
        arc.position.set(bayCenter + 0.2, baseY + 0.2, 0.04);
        arc.rotation.z = -0.35;
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.105, 14, 12),
          new THREE.MeshStandardMaterial({ color: '#9ab0a8', roughness: 0.46, metalness: 0.15 })
        );
        orb.position.set(bayCenter + 0.2, baseY + 0.2, 0.04);
        bg.add(stand, arc, orb);
      } else if (row === 0 && bay === 1) {
        const vasePts = [
          new THREE.Vector2(0, 0), new THREE.Vector2(0.06, 0), new THREE.Vector2(0.088, 0.08),
          new THREE.Vector2(0.064, 0.19), new THREE.Vector2(0.046, 0.25), new THREE.Vector2(0.058, 0.28),
        ];
        const vase = new THREE.Mesh(new THREE.LatheGeometry(vasePts, 14), new THREE.MeshStandardMaterial({ color: '#efe4d0', roughness: 0.26 }));
        vase.position.set(bayCenter + 0.22, baseY, 0.04);
        bg.add(vase);
      }
      const limitX = (row === 1 && bay === 1) || (row === 2 && bay === -1) || (row === 0 && bay === 1) ? bayCenter + 0.02 : bayEnd;
      let idx = 0;
      while (cursorX < limitX - 0.05) {
        const bw = 0.042 + pseudo() * 0.036;
        const bh = row === 4 ? 0.21 + pseudo() * 0.08 : 0.25 + pseudo() * 0.13;
        const bd = 0.19 + pseudo() * 0.05;
        const bk = new THREE.Mesh(
          new THREE.BoxGeometry(bw, bh, bd),
          new THREE.MeshStandardMaterial({
            color: bookPalette[(row * 5 + idx + (bay > 0 ? 3 : 0)) % bookPalette.length],
            roughness: 0.72,
          })
        );
        const tilt = idx === 0 && row % 2 === 0 ? 0 : pseudo() > 0.84 ? 0.16 : 0;
        bk.position.set(cursorX + bw / 2, baseY + bh / 2, 0.04 - (0.24 - bd) * 0.4);
        bk.rotation.z = tilt;
        bg.add(bk);
        if (idx % 2 === 0) {
          const band = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.004, 0.014, 0.01), brassMat);
          band.position.set(bk.position.x, baseY + bh * 0.74, bk.position.z + bd / 2 + 0.004);
          bg.add(band);
        }
        cursorX += bw + 0.012 + (tilt ? 0.04 : 0);
        idx++;
      }
    }
  });
  const miniFrame = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.29, 0.03), brassMat);
  miniFrame.position.set(-0.55, 1.0, -0.05);
  const miniArt = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.23), new THREE.MeshStandardMaterial({ map: textures.hearthPainting, roughness: 0.55 }));
  miniArt.position.set(-0.55, 1.0, -0.032);
  bg.add(miniFrame, miniArt);
  return bg;
}

/** Vintage parlour gramophone cabinet with fluted LatheGeometry brass horn & warm dial */
function makeGramophoneCabinet(
  textures: TextureBundle,
  walnutMat: THREE.MeshStandardMaterial,
  darkWoodMat: THREE.MeshStandardMaterial,
  brassMat: THREE.MeshStandardMaterial
): THREE.Group {
  const gg = new THREE.Group();
  for (const [lx, lz] of [[-0.25, -0.17], [0.25, -0.17], [-0.25, 0.17], [0.25, 0.17]]) {
    const leg = makeTurnedFoot(0.28, 0.036, darkWoodMat);
    leg.position.set(lx, 0, lz);
    gg.add(leg);
  }
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.54, 0.44), walnutMat);
  body.position.y = 0.55;
  const topCap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.05, 0.5), darkWoodMat);
  topCap.position.y = 0.84;
  const grilleBg = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.28, 0.02), new THREE.MeshStandardMaterial({ color: '#1b1411', roughness: 0.9 }));
  grilleBg.position.set(0, 0.52, 0.22);
  for (let i = -2; i <= 2; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.26, 0.03), brassMat);
    slat.position.set(i * 0.07, 0.52, 0.23);
    gg.add(slat);
  }
  const dial = new THREE.Mesh(
    new THREE.CircleGeometry(0.055, 16),
    new THREE.MeshStandardMaterial({ color: '#ffe8b2', emissive: '#ffae44', emissiveIntensity: 1.0 })
  );
  dial.position.set(0, 0.72, 0.225);
  const platter = new THREE.Mesh(new THREE.CylinderGeometry(0.155, 0.16, 0.028, 22), brassMat);
  platter.position.set(-0.04, 0.88, 0.02);
  const vinyl = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.01, 22), new THREE.MeshStandardMaterial({ color: '#18181c', roughness: 0.28, metalness: 0.12 }));
  vinyl.position.set(-0.04, 0.896, 0.02);
  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.048, 0.012, 16), new THREE.MeshStandardMaterial({ color: '#7a202e', roughness: 0.6 }));
  label.position.set(-0.04, 0.898, 0.02);
  const neck = new THREE.Mesh(
    new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.16, 0.86, -0.1),
        new THREE.Vector3(0.19, 1.06, -0.14),
        new THREE.Vector3(0.06, 1.18, -0.06),
      ]),
      14,
      0.022,
      8,
      false
    ),
    brassMat
  );
  const hornPts = [
    new THREE.Vector2(0.022, 0.0),
    new THREE.Vector2(0.036, 0.12),
    new THREE.Vector2(0.068, 0.24),
    new THREE.Vector2(0.135, 0.34),
    new THREE.Vector2(0.225, 0.41),
    new THREE.Vector2(0.248, 0.43),
  ];
  const horn = new THREE.Mesh(
    new THREE.LatheGeometry(hornPts, 20),
    new THREE.MeshStandardMaterial({ color: '#d9b060', metalness: 0.84, roughness: 0.24, side: THREE.DoubleSide })
  );
  horn.position.set(0.06, 1.16, -0.06);
  horn.rotation.x = 1.02;
  horn.rotation.z = -0.25;
  gg.add(body, topCap, grilleBg, dial, platter, vinyl, label, neck, horn);
  addSoftGlow(gg, textures, 0, 0.72, 0.28, 0.45, 0.25, '#ffba52');
  return gg;
}

/** Pleated-shade brass parlour table lamp for warm reading-nook pool */
function makeParlourTableLamp(textures: TextureBundle, brassMat: THREE.MeshStandardMaterial): THREE.Group {
  const lg = new THREE.Group();
  const basePts = [
    new THREE.Vector2(0, 0), new THREE.Vector2(0.1, 0), new THREE.Vector2(0.09, 0.03),
    new THREE.Vector2(0.045, 0.07), new THREE.Vector2(0.062, 0.16), new THREE.Vector2(0.028, 0.24),
    new THREE.Vector2(0.022, 0.34),
  ];
  const stand = new THREE.Mesh(new THREE.LatheGeometry(basePts, 14), brassMat);
  const shade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.125, 0.21, 0.22, 16, 1, true),
    new THREE.MeshStandardMaterial({
      color: '#f5e4c2',
      emissive: '#ffbc62',
      emissiveIntensity: 0.92,
      roughness: 0.78,
      side: THREE.DoubleSide,
    })
  );
  shade.position.y = 0.42;
  const trimBot = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.008, 6, 18), brassMat);
  trimBot.rotation.x = Math.PI / 2;
  trimBot.position.y = 0.31;
  const trimTop = new THREE.Mesh(new THREE.TorusGeometry(0.125, 0.008, 6, 18), brassMat);
  trimTop.rotation.x = Math.PI / 2;
  trimTop.position.y = 0.53;
  lg.add(stand, shade, trimBot, trimTop);
  addSoftGlow(lg, textures, 0, 0.38, 0, 1.25, 0.32, '#ffc66d');
  return lg;
}

/** Multi-arm Victorian wrought-iron & antique brass chandelier with frosted tulip shades */
function makeHearthChandelier(
  textures: TextureBundle,
  ironMat: THREE.MeshStandardMaterial,
  brassMat: THREE.MeshStandardMaterial
): THREE.Group {
  const cg = new THREE.Group();
  const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.19, 0.07, 14), brassMat);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.62, 8), ironMat);
  rod.position.y = -0.32;
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.11, 12, 10), brassMat);
  hub.position.y = -0.66;
  const finial = new THREE.Mesh(new THREE.ConeGeometry(0.055, 0.12, 10), brassMat);
  finial.position.y = -0.82;
  finial.rotation.x = Math.PI;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.02, 8, 22), ironMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.62;
  cg.add(canopy, rod, hub, finial, ring);

  const shadeMat = new THREE.MeshStandardMaterial({
    color: '#fff1cc',
    emissive: '#ffb958',
    emissiveIntensity: 1.45,
    roughness: 0.35,
    side: THREE.DoubleSide,
  });
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const tx = Math.cos(a) * 0.42;
    const tz = Math.sin(a) * 0.42;
    const spoke = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, -0.66, 0),
          new THREE.Vector3(tx * 0.55, -0.78, tz * 0.55),
          new THREE.Vector3(tx, -0.62, tz),
        ]),
        10,
        0.014,
        6,
        false
      ),
      ironMat
    );
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.036, 0.04, 10), brassMat);
    cup.position.set(tx, -0.58, tz);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.11, 0.15, 12, 1, true), shadeMat);
    shade.position.set(tx, -0.49, tz);
    shade.rotation.x = Math.PI;
    cg.add(spoke, cup, shade);
    addSoftGlow(cg, textures, tx, -0.5, tz, 0.88, 0.25, '#ffbe62');
  }
  return cg;
}

/** Build the complete flagship Victorian Alpine cottage interior inside `the_hearth`. */
export function buildHearthInterior(
  g: THREE.Group,
  w: number,
  d: number,
  h: number,
  textures: TextureBundle,
  mats: DressingMats,
  fireFlames: THREE.Mesh[],
  livingRefs: { fireplaceLight: THREE.PointLight | null }
) {
  const hw = w / 2 - 0.42; // 3.68 inner X
  const hd = d / 2 - 0.42; // 3.18 inner Z
  const innerW = hw * 2;   // 7.36
  const innerD = hd * 2;   // 6.36
  const doorHalf = 1.06;

  const plasterMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    map: textures.plasterCream,
    bumpMap: textures.plasterBump,
    bumpScale: 0.025,
    roughness: 0.9,
    metalness: 0.0,
  });
  const oakFloorMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    map: textures.oakFloorPlank,
    bumpMap: textures.oakFloorBump,
    bumpScale: 0.035,
    roughness: 0.56,
    metalness: 0.03,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  const walnutMat = new THREE.MeshStandardMaterial({
    color: '#ffffff',
    map: textures.walnutDark,
    roughness: 0.48,
    metalness: 0.04,
  });
  const deepWalnutMat = new THREE.MeshStandardMaterial({ color: '#3b2419', roughness: 0.54, metalness: 0.04 });
  const hearthStoneMat = new THREE.MeshStandardMaterial({
    color: '#cfc3b2',
    map: textures.hearthStone,
    bumpMap: textures.hearthStoneBump,
    bumpScale: 0.068,
    roughness: 0.92,
    metalness: 0.02,
  });
  const brassMat = new THREE.MeshStandardMaterial({ color: '#cca258', metalness: 0.84, roughness: 0.25 });
  const ironMat = new THREE.MeshStandardMaterial({ color: '#262426', metalness: 0.68, roughness: 0.46 });
  const creamTrimMat = new THREE.MeshStandardMaterial({ color: '#ede0c8', roughness: 0.72 });

  // ── 1. FLOOR & COFFERED TIMBER CEILING ──
  const floorOverlay = new THREE.Mesh(new THREE.BoxGeometry(innerW + 0.04, 0.02, innerD + 0.04), oakFloorMat);
  floorOverlay.position.y = FLOOR_Y - 0.01;
  floorOverlay.receiveShadow = true;
  g.add(floorOverlay);

  const ceilingSlab = new THREE.Mesh(new THREE.BoxGeometry(innerW + 0.08, 0.08, innerD + 0.08), plasterMat);
  ceilingSlab.position.y = h - 0.1;
  g.add(ceilingSlab);

  for (const bz of [-1.95, 0, 1.95]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(innerW + 0.06, 0.24, 0.24), deepWalnutMat);
    beam.position.set(0, h - 0.24, bz);
    g.add(beam);
    for (const s of [-1, 1]) {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.68, 0.15), deepWalnutMat);
      brace.position.set(s * (hw - 0.24), h - 0.48, bz);
      brace.rotation.z = s * 0.72;
      const strap = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.26, 0.26), ironMat);
      strap.position.set(s * (hw - 0.68), h - 0.24, bz);
      g.add(brace, strap);
    }
  }
  for (const px of [-2.2, 0, 2.2]) {
    const purlin = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.12, innerD), deepWalnutMat);
    purlin.position.set(px, h - 0.18, 0);
    g.add(purlin);
  }

  for (const [cx, cz, cw, cd] of [
    [0, -hd + 0.06, innerW, 0.14],
    [0, hd - 0.06, innerW, 0.14],
    [-hw + 0.06, 0, 0.14, innerD],
    [hw - 0.06, 0, 0.14, innerD],
  ]) {
    const cornUpper = new THREE.Mesh(new THREE.BoxGeometry(cw, 0.12, cd), deepWalnutMat);
    cornUpper.position.set(cx, h - 0.2, cz);
    const cornLower = new THREE.Mesh(new THREE.BoxGeometry(cw * 0.995, 0.08, cd * 0.72), creamTrimMat);
    cornLower.position.set(cx, h - 0.29, cz);
    g.add(cornUpper, cornLower);
  }

  // ── 2. TEXTURED LIME-PLASTER WALL SKINS, RECESSED WAINSCOTING & PILASTERS ──
  const wsH = 1.06;
  const wallH = h - 0.14 - FLOOR_Y;
  const plasterMidY = FLOOR_Y + wallH / 2;

  const addPlasterWall = (pw: number, ph: number, pd: number, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), plasterMat);
    m.position.set(x, y, z);
    m.receiveShadow = true;
    g.add(m);
  };
  addPlasterWall(0.04, wallH, innerD, -hw + 0.02, plasterMidY, 0);
  addPlasterWall(innerW, wallH, 0.04, 0, plasterMidY, -hd + 0.02);
  addPlasterWall(innerW, wallH, 0.04, 0, plasterMidY, hd - 0.02);
  const eSeg = innerD / 2 - doorHalf;
  addPlasterWall(0.04, wallH, eSeg, hw - 0.02, plasterMidY, -doorHalf - eSeg / 2);
  addPlasterWall(0.04, wallH, eSeg, hw - 0.02, plasterMidY, doorHalf + eSeg / 2);
  addPlasterWall(0.04, h - 0.14 - 2.75, doorHalf * 2, hw - 0.02, 2.75 + (h - 0.14 - 2.75) / 2, 0);

  const addWainscotRun = (length: number, x: number, z: number, rotY: number) => {
    const wg = new THREE.Group();
    wg.position.set(x, FLOOR_Y, z);
    wg.rotation.y = rotY;
    const back = new THREE.Mesh(new THREE.BoxGeometry(length, wsH, 0.04), walnutMat);
    back.position.set(0, wsH / 2, 0.02);
    const base = new THREE.Mesh(new THREE.BoxGeometry(length + 0.02, 0.15, 0.075), deepWalnutMat);
    base.position.set(0, 0.075, 0.038);
    const rail = new THREE.Mesh(new THREE.BoxGeometry(length + 0.03, 0.075, 0.092), deepWalnutMat);
    rail.position.set(0, wsH + 0.02, 0.042);
    wg.add(back, base, rail);

    const panels = Math.max(1, Math.floor(length / 0.85));
    const pw = length / panels;
    for (let i = 0; i < panels; i++) {
      const px = -length / 2 + (i + 0.5) * pw;
      const stile = new THREE.Mesh(new THREE.BoxGeometry(0.07, wsH - 0.14, 0.032), deepWalnutMat);
      stile.position.set(-length / 2 + i * pw, 0.15 + (wsH - 0.15) / 2, 0.046);
      const inset = new THREE.Mesh(new THREE.BoxGeometry(pw - 0.18, wsH - 0.34, 0.022), deepWalnutMat);
      inset.position.set(px, 0.16 + (wsH - 0.16) / 2, 0.044);
      const trimInner = new THREE.Mesh(new THREE.BoxGeometry(pw - 0.24, wsH - 0.42, 0.016), walnutMat);
      trimInner.position.set(px, 0.16 + (wsH - 0.16) / 2, 0.056);
      wg.add(stile, inset, trimInner);
    }
    const endStile = new THREE.Mesh(new THREE.BoxGeometry(0.07, wsH - 0.14, 0.032), deepWalnutMat);
    endStile.position.set(length / 2, 0.15 + (wsH - 0.15) / 2, 0.046);
    wg.add(endStile);
    g.add(wg);
  };
  addWainscotRun(innerD - 0.08, -hw + 0.04, 0, Math.PI / 2);
  addWainscotRun(innerW - 0.08, 0, -hd + 0.04, 0);
  addWainscotRun(innerW - 0.08, 0, hd - 0.04, Math.PI);
  addWainscotRun(eSeg - 0.06, hw - 0.04, -doorHalf - eSeg / 2, -Math.PI / 2);
  addWainscotRun(eSeg - 0.06, hw - 0.04, doorHalf + eSeg / 2, -Math.PI / 2);

  for (const cx of [-hw + 0.09, hw - 0.09]) {
    for (const cz of [-hd + 0.09, hd - 0.09]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, wallH, 0.18), deepWalnutMat);
      post.position.set(cx, plasterMidY, cz);
      g.add(post);
    }
  }

  for (const sz of [-doorHalf - 0.07, doorHalf + 0.07]) {
    const jamb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.84, 0.16), deepWalnutMat);
    jamb.position.set(hw - 0.04, 1.42, sz);
    g.add(jamb);
  }
  const doorHeader = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.22, doorHalf * 2 + 0.42), deepWalnutMat);
  doorHeader.position.set(hw - 0.04, 2.86, 0);
  const doorTransom = new THREE.Mesh(new THREE.TorusGeometry(doorHalf + 0.06, 0.055, 8, 20, Math.PI), brassMat);
  doorTransom.rotation.y = -Math.PI / 2;
  doorTransom.position.set(hw - 0.05, 2.9, 0);
  const doorGarland = makeGarlandSwag(2.45, 0.2, mats, 5);
  doorGarland.position.set(hw - 0.16, 3.04, 0);
  doorGarland.rotation.y = -Math.PI / 2;
  const dm = new THREE.Mesh(
    new THREE.BoxGeometry(0.82, 0.022, 1.48),
    new THREE.MeshStandardMaterial({ map: textures.doorMat, roughness: 0.94 })
  );
  dm.position.set(hw - 0.62, FLOOR_Y + 0.011, 0);
  g.add(doorHeader, doorTransom, doorGarland, dm);

  // ── 3. REFINED INTERIOR WINDOWS WITH COOL TWILIGHT DEPTH ──
  const winNorthMain = makeCottageWindow(1.88, 1.68, true, textures, deepWalnutMat, creamTrimMat, brassMat);
  winNorthMain.position.set(1.52, 2.18, -hd + 0.04);
  const drapesMain = makePleatedCurtains(1.92, 2.26, '#1b4034', brassMat);
  drapesMain.position.set(1.52, 2.16, -hd + 0.14);
  const sillLantern = makeBrassCandlestick(textures, brassMat, 0.15);
  sillLantern.position.set(1.92, 1.37, -hd + 0.25);
  g.add(winNorthMain, drapesMain, sillLantern);

  const winNorthWest = makeCottageWindow(1.18, 1.38, false, textures, deepWalnutMat, creamTrimMat, brassMat);
  winNorthWest.position.set(-2.35, 2.34, -hd + 0.04);
  const drapesNW = makePleatedCurtains(1.2, 1.88, '#1b4034', brassMat);
  drapesNW.position.set(-2.35, 2.28, -hd + 0.14);
  g.add(winNorthWest, drapesNW);

  const winEast = makeCottageWindow(1.06, 1.48, false, textures, deepWalnutMat, creamTrimMat, brassMat);
  winEast.position.set(hw - 0.04, 2.24, -2.18);
  winEast.rotation.y = -Math.PI / 2;
  g.add(winEast);

  // ── 4. HERO FOCAL POINT — PROPERLY PROPORTIONED STONE ALPINE FIREPLACE ──
  const fpGroup = new THREE.Group();
  fpGroup.position.set(0, FLOOR_Y, 0);

  const hearthSlab = new THREE.Mesh(new THREE.BoxGeometry(3.38, 0.16, 1.24), hearthStoneMat);
  hearthSlab.position.set(0, 0.08, 2.58);
  const hearthLip = new THREE.Mesh(new THREE.BoxGeometry(3.48, 0.06, 1.32), new THREE.MeshStandardMaterial({ color: '#5c534a', roughness: 0.78 }));
  hearthLip.position.set(0, 0.15, 2.56);
  fpGroup.add(hearthSlab, hearthLip);

  const cheekW = 0.78;
  for (const s of [-1, 1]) {
    const cheek = new THREE.Mesh(new THREE.BoxGeometry(cheekW, 1.56, 0.94), hearthStoneMat);
    cheek.position.set(s * 1.15, 0.16 + 0.78, 2.7);
    const pilCap = new THREE.Mesh(new THREE.BoxGeometry(cheekW + 0.1, 0.1, 1.02), deepWalnutMat);
    pilCap.position.set(s * 1.15, 1.72, 2.68);
    const corbel = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.28, 0.24), deepWalnutMat);
    corbel.position.set(s * 1.48, 1.66, 2.2);
    fpGroup.add(cheek, pilCap, corbel);
  }
  const breastLower = new THREE.Mesh(new THREE.BoxGeometry(2.68, 1.18, 0.92), hearthStoneMat);
  breastLower.position.set(0, 2.38, 2.74);
  const breastUpper = new THREE.Mesh(new THREE.BoxGeometry(2.22, 1.16, 0.84), hearthStoneMat);
  breastUpper.position.set(0, 3.48, 2.78);

  const archFrameShape = new THREE.Shape();
  archFrameShape.moveTo(-0.88, 0);
  archFrameShape.lineTo(-0.88, 1.32);
  archFrameShape.lineTo(0.88, 1.32);
  archFrameShape.lineTo(0.88, 0);
  archFrameShape.lineTo(0.68, 0);
  archFrameShape.lineTo(0.68, 0.84);
  archFrameShape.absarc(0, 0.78, 0.68, 0, Math.PI, false);
  archFrameShape.lineTo(-0.68, 0);
  archFrameShape.closePath();
  const archSurround = new THREE.Mesh(
    new THREE.ExtrudeGeometry(archFrameShape, { depth: 0.22, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.025, bevelSegments: 2 }),
    hearthStoneMat
  );
  archSurround.position.set(0, 0.16, 2.18);
  const fpKeystone = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.3, 0.28), new THREE.MeshStandardMaterial({ color: '#8f8476', roughness: 0.84 }));
  fpKeystone.position.set(0, 1.5, 2.26);

  const sootMat = new THREE.MeshStandardMaterial({ color: '#211916', roughness: 0.96 });
  const fbBack = new THREE.Mesh(new THREE.BoxGeometry(1.56, 1.48, 0.12), sootMat);
  fbBack.position.set(0, 0.88, 2.94);
  const fbCeil = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.12, 0.85), sootMat);
  fbCeil.position.set(0, 1.56, 2.58);
  fpGroup.add(breastLower, breastUpper, archSurround, fpKeystone, fbBack, fbCeil);

  const mantelShelf = new THREE.Mesh(new THREE.BoxGeometry(3.46, 0.13, 1.12), deepWalnutMat);
  mantelShelf.position.set(0, 1.8, 2.62);
  const mantelTrim = new THREE.Mesh(new THREE.BoxGeometry(3.26, 0.07, 1.02), walnutMat);
  mantelTrim.position.set(0, 1.71, 2.64);
  fpGroup.add(mantelShelf, mantelTrim);

  for (const gx of [-0.42, -0.14, 0.14, 0.42]) {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.46), ironMat);
    bar.position.set(gx, 0.25, 2.52);
    fpGroup.add(bar);
  }
  const frontGrate = new THREE.Mesh(new THREE.BoxGeometry(1.06, 0.05, 0.04), ironMat);
  frontGrate.position.set(0, 0.27, 2.3);
  fpGroup.add(frontGrate);
  const emberColors = ['#d94512', '#f26a1b', '#ff9e2c', '#821c08'];
  for (let i = 0; i < 14; i++) {
    const coal = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.055 + (i % 3) * 0.02, 0),
      new THREE.MeshStandardMaterial({
        color: '#2b120a',
        emissive: emberColors[i % emberColors.length],
        emissiveIntensity: 1.5 + (i % 3) * 0.45,
        roughness: 0.9,
      })
    );
    coal.position.set(-0.42 + (i % 7) * 0.14 + Math.sin(i * 2.1) * 0.03, 0.22 + (i % 2) * 0.025, 2.45 + (i < 7 ? 0.08 : -0.06));
    coal.rotation.set(i, i * 0.7, 0);
    fpGroup.add(coal);
  }
  const birchMat = new THREE.MeshStandardMaterial({ color: '#d8cbb4', roughness: 0.9 });
  const barkMat = new THREE.MeshStandardMaterial({ color: '#5c4230', roughness: 0.94 });
  const logSpecs: Array<[number, number, number, number, number]> = [
    [-0.14, 0.34, 2.5, 0.38, 0.18],
    [0.14, 0.36, 2.48, -0.44, -0.14],
    [0.02, 0.44, 2.54, 0.12, 0.28],
  ];
  for (const [lx, ly, lz, ry, rz] of logSpecs) {
    const log = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.082, 0.68, 10), [barkMat, birchMat, birchMat]);
    log.rotation.set(0, ry, Math.PI / 2 + rz);
    log.position.set(lx, ly, lz);
    fpGroup.add(log);
  }

  const flameConfigs: Array<[number, number, number, number, number, string, string]> = [
    [0.0, 0.58, 2.48, 0.14, 0.52, '#ffefc0', '#ff9b2a'],
    [-0.22, 0.52, 2.46, 0.11, 0.42, '#ffc95c', '#e85218'],
    [0.24, 0.51, 2.47, 0.11, 0.4, '#ffd46b', '#ea581c'],
    [-0.08, 0.55, 2.52, 0.12, 0.46, '#ffe08a', '#f26a1b'],
  ];
  for (const [fx, fy, fz, fr, fh, col, em] of flameConfigs) {
    const fl = new THREE.Mesh(
      new THREE.ConeGeometry(fr, fh, 8),
      new THREE.MeshStandardMaterial({ color: col, emissive: em, emissiveIntensity: 2.8, transparent: true, opacity: 0.92 })
    );
    fl.position.set(fx, fy, fz);
    fireFlames.push(fl);
    fpGroup.add(fl);
  }
  addSoftGlow(fpGroup, textures, 0, 0.64, 2.38, 2.4, 0.36, '#ff8834');

  const fBar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 2.02, 10), brassMat);
  fBar.rotation.z = Math.PI / 2;
  fBar.position.set(0, 0.28, 1.98);
  fpGroup.add(fBar);
  for (const sx of [-1.01, -0.35, 0.35, 1.01]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.026, 0.16, 8), brassMat);
    post.position.set(sx, 0.22, 1.98);
    fpGroup.add(post);
    if (Math.abs(sx) > 0.9) {
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), brassMat);
      cap.position.set(sx, 0.32, 1.98);
      fpGroup.add(cap);
    }
  }

  const basket = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.21, 0.36, 14, 1, true), new THREE.MeshStandardMaterial({ color: '#7d5432', roughness: 0.9, side: THREE.DoubleSide }));
  basket.position.set(-1.92, 0.18, 2.42);
  const basketRim = new THREE.Mesh(new THREE.TorusGeometry(0.26, 0.025, 8, 16), new THREE.MeshStandardMaterial({ color: '#644024', roughness: 0.88 }));
  basketRim.rotation.x = Math.PI / 2;
  basketRim.position.set(-1.92, 0.36, 2.42);
  fpGroup.add(basket, basketRim);
  for (let i = 0; i < 5; i++) {
    const fl = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.058, 0.44, 8), [barkMat, birchMat, birchMat]);
    const a = (i / 5) * Math.PI * 2;
    fl.position.set(-1.92 + Math.cos(a) * 0.09, 0.34, 2.42 + Math.sin(a) * 0.09);
    fl.rotation.set(Math.sin(a) * 0.18, 0, Math.cos(a) * 0.18);
    fpGroup.add(fl);
  }

  const tsBase = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.045, 12), ironMat);
  tsBase.position.set(1.88, 0.022, 2.42);
  const tsPole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.72, 8), ironMat);
  tsPole.position.set(1.88, 0.38, 2.42);
  const tsLoop = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.012, 6, 12), brassMat);
  tsLoop.position.set(1.88, 0.76, 2.42);
  fpGroup.add(tsBase, tsPole, tsLoop);
  for (let i = 0; i < 3; i++) {
    const ta = (i / 3) * Math.PI * 2;
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.09, 6), brassMat);
    handle.position.set(1.88 + Math.cos(ta) * 0.055, 0.65, 2.42 + Math.sin(ta) * 0.055);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.52, 6), ironMat);
    shaft.position.set(1.88 + Math.cos(ta) * 0.055, 0.35, 2.42 + Math.sin(ta) * 0.055);
    fpGroup.add(handle, shaft);
  }

  // Mantelpiece Dressing: Oil painting + picture light, carriage clock, candlesticks, lush evergreen garland & stockings
  const paintFrame = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.98, 0.08), brassMat);
  paintFrame.position.set(0, 2.74, 2.26);
  const paintCanvas = new THREE.Mesh(
    new THREE.PlaneGeometry(1.48, 0.8),
    new THREE.MeshStandardMaterial({ map: textures.hearthPainting, roughness: 0.48 })
  );
  paintCanvas.rotation.y = Math.PI;
  paintCanvas.position.set(0, 2.74, 2.21);
  const picArm = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.62, 8), brassMat);
  picArm.rotation.z = Math.PI / 2;
  picArm.position.set(0, 3.31, 2.08);
  addSoftGlow(fpGroup, textures, 0, 3.12, 2.1, 1.35, 0.22, '#ffd088');
  fpGroup.add(paintFrame, paintCanvas, picArm);

  const clkCase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.26, 0.14), deepWalnutMat);
  clkCase.position.set(0, 1.99, 2.26);
  const clkArch = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 0.14, 16, 1, false, Math.PI * 0.5, Math.PI), deepWalnutMat);
  clkArch.rotation.set(Math.PI / 2, 0, 0);
  clkArch.position.set(0, 2.12, 2.26);
  const clkFace = new THREE.Mesh(
    new THREE.CircleGeometry(0.1, 18),
    new THREE.MeshStandardMaterial({ map: textures.clockFace, emissive: '#ffcf76', emissiveIntensity: 0.35 })
  );
  clkFace.rotation.y = Math.PI;
  clkFace.position.set(0, 2.04, 2.185);
  fpGroup.add(clkCase, clkArch, clkFace);

  for (const sx of [-1.22, 1.22]) {
    const cs = makeBrassCandlestick(textures, brassMat, 0.22);
    cs.position.set(sx, 1.86, 2.24);
    fpGroup.add(cs);
  }

  // Lush multi-layered evergreen mantel garland with boughs, holly berries & warm fairy pinpoints
  const mGarland = new THREE.Group();
  mGarland.position.set(0, 1.84, 2.02);
  const boughCols = ['#183c2f', '#214d3b', '#143328'];
  const berryMat = new THREE.MeshStandardMaterial({ color: '#9c2232', roughness: 0.35 });
  const pinLightMat = new THREE.MeshStandardMaterial({ color: '#fff3c8', emissive: '#ffbd58', emissiveIntensity: 2.2 });
  const swags = 3;
  const totalGarW = 3.1;
  for (let sIdx = 0; sIdx < swags; sIdx++) {
    const xStart = -totalGarW / 2 + (sIdx / swags) * totalGarW;
    const xEnd = xStart + totalGarW / swags;
    const xMid = (xStart + xEnd) / 2;
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(xStart, 0.01, 0),
      new THREE.Vector3(xMid, -0.22, -0.05),
      new THREE.Vector3(xEnd, 0.01, 0)
    );
    const pts = curve.getPoints(10);
    pts.forEach((pt, idx) => {
      for (let t = 0; t < 2; t++) {
        const sprig = new THREE.Mesh(
          new THREE.ConeGeometry(0.052, 0.14, 6),
          new THREE.MeshStandardMaterial({ color: boughCols[(sIdx + idx + t) % 3], roughness: 0.9 })
        );
        sprig.position.set(pt.x + (t - 0.5) * 0.035, pt.y + (t === 0 ? -0.01 : 0.018), pt.z - 0.02);
        sprig.rotation.set(Math.PI * 0.44 + (t - 0.5) * 0.35, 0, (idx % 2 === 0 ? 1 : -1) * 0.65);
        mGarland.add(sprig);
      }
      if (idx % 3 === 1) {
        const berry = new THREE.Mesh(new THREE.SphereGeometry(0.022, 6, 6), berryMat);
        berry.position.set(pt.x + 0.015, pt.y - 0.015, pt.z - 0.068);
        mGarland.add(berry);
      }
      if (idx % 4 === 2) {
        const dot = new THREE.Mesh(new THREE.SphereGeometry(0.018, 6, 6), pinLightMat);
        dot.position.set(pt.x - 0.01, pt.y + 0.01, pt.z - 0.072);
        mGarland.add(dot);
      }
    });
  }
  fpGroup.add(mGarland);

  const stockSpecs: Array<[number, string, string]> = [
    [-0.78, '#731e2c', '#183b32'],
    [0.0, '#183b32', '#c89e57'],
    [0.78, '#8a2b34', '#dfd1b6'],
  ];
  for (const [sx, bCol, hCol] of stockSpecs) {
    const stk = makeStocking(bCol, hCol, creamTrimMat);
    stk.position.set(sx, 1.72, 2.02);
    stk.rotation.y = Math.PI;
    fpGroup.add(stk);
  }

  for (const sx of [-2.45, 2.45]) {
    const sc = makeWallSconce(textures, brassMat, ironMat);
    sc.position.set(sx, 2.38, hd - 0.06);
    sc.rotation.y = Math.PI;
    g.add(sc);
  }
  g.add(fpGroup);

  // ── 5. HEIRLOOM PERSIAN RUG & CONVERSATION FURNITURE ──
  const rug = new THREE.Mesh(
    new THREE.BoxGeometry(4.45, 0.018, 3.45),
    new THREE.MeshStandardMaterial({ color: '#f3ead9', map: textures.persianRug, roughness: 0.98 })
  );
  rug.position.set(0, FLOOR_Y + 0.012, 0.05);
  rug.receiveShadow = true;
  const fringeMat = new THREE.MeshStandardMaterial({ color: '#e4d6bb', roughness: 0.96 });
  for (const fx of [-2.26, 2.26]) {
    const fr = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.012, 3.36), fringeMat);
    fr.position.set(fx, FLOOR_Y + 0.008, 0.05);
    g.add(fr);
  }
  g.add(rug);

  const mainSofa = makeChesterfieldSofa(2.08, 0.88, 3, '#6c1b29', deepWalnutMat, brassMat);
  mainSofa.position.set(0, RUG_TOP_Y, -1.1);
  const plaidMat = new THREE.MeshStandardMaterial({ map: textures.plaidFabric, roughness: 0.9 });
  const ivoryKnitMat = new THREE.MeshStandardMaterial({ color: '#dfd0b4', roughness: 0.97 });
  const knitTrimMat = new THREE.MeshStandardMaterial({ color: '#c4b18e', roughness: 0.98 });
  const pL = makePillow(plaidMat, 0.34, 0.32);
  pL.position.set(-0.6, 0.62, -0.14);
  pL.rotation.set(-0.22, 0.25, 0.14);
  const pR = makePillow(ivoryKnitMat, 0.3, 0.28);
  pR.position.set(0.6, 0.6, -0.14);
  pR.rotation.set(-0.2, -0.28, -0.14);
  const throwShape = new THREE.Shape();
  throwShape.moveTo(0.72, 0.49);
  throwShape.quadraticCurveTo(0.77, 0.78, 0.93, 0.79);
  throwShape.quadraticCurveTo(1.08, 0.79, 1.09, 0.6);
  throwShape.lineTo(1.09, 0.28);
  throwShape.lineTo(1.035, 0.28);
  throwShape.lineTo(1.035, 0.6);
  throwShape.quadraticCurveTo(1.025, 0.735, 0.93, 0.735);
  throwShape.quadraticCurveTo(0.82, 0.73, 0.78, 0.49);
  throwShape.closePath();
  const throwDrape = new THREE.Mesh(
    new THREE.ExtrudeGeometry(throwShape, { depth: 0.34, bevelEnabled: true, bevelThickness: 0.016, bevelSize: 0.012, bevelSegments: 2 }),
    ivoryKnitMat
  );
  throwDrape.position.set(0, 0, -0.08);
  const throwStripe = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.032, 0.37), new THREE.MeshStandardMaterial({ color: '#7a222e', roughness: 0.96 }));
  throwStripe.position.set(1.062, 0.34, 0.09);
  const throwFringe = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.045, 0.36), knitTrimMat);
  throwFringe.position.set(1.062, 0.258, 0.09);
  mainSofa.add(pL, pR, throwDrape, throwStripe, throwFringe);
  g.add(mainSofa);

  const sideSofa = makeChesterfieldSofa(1.76, 0.84, 2, '#1d4236', deepWalnutMat, brassMat);
  sideSofa.rotation.y = Math.PI / 2;
  sideSofa.position.set(-1.92, RUG_TOP_Y, -0.25);
  const sidePillow = makePillow(plaidMat, 0.3, 0.28);
  sidePillow.position.set(-0.48, 0.6, -0.14);
  sidePillow.rotation.set(-0.2, 0.32, 0.14);
  sideSofa.add(sidePillow);
  g.add(sideSofa);

  const tableG = new THREE.Group();
  tableG.position.set(0, RUG_TOP_Y, 0.25);
  for (const [tx, tz] of [[-0.52, -0.28], [0.52, -0.28], [-0.52, 0.28], [0.52, 0.28]]) {
    const leg = makeTurnedFoot(0.36, 0.042, deepWalnutMat);
    leg.position.set(tx, 0, tz);
    tableG.add(leg);
  }
  const tApron = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.075, 0.62), deepWalnutMat);
  tApron.position.y = 0.34;
  const tDrawerKnob = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 8), brassMat);
  tDrawerKnob.position.set(0, 0.34, 0.325);
  const tShelf = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.028, 0.48), walnutMat);
  tShelf.position.y = 0.12;
  const tTopShape = new THREE.Shape();
  tTopShape.moveTo(-0.56, -0.35);
  tTopShape.lineTo(0.56, -0.35);
  tTopShape.quadraticCurveTo(0.64, -0.35, 0.64, -0.27);
  tTopShape.lineTo(0.64, 0.27);
  tTopShape.quadraticCurveTo(0.64, 0.35, 0.56, 0.35);
  tTopShape.lineTo(-0.56, 0.35);
  tTopShape.quadraticCurveTo(-0.64, 0.35, -0.64, 0.27);
  tTopShape.lineTo(-0.64, -0.27);
  tTopShape.quadraticCurveTo(-0.64, -0.35, -0.56, -0.35);
  const tTop = new THREE.Mesh(
    new THREE.ExtrudeGeometry(tTopShape, { depth: 0.04, bevelEnabled: true, bevelThickness: 0.01, bevelSize: 0.012, bevelSegments: 2 }),
    walnutMat
  );
  tTop.rotation.x = Math.PI / 2;
  tTop.position.y = 0.42;
  const bookCov = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.036, 0.21), new THREE.MeshStandardMaterial({ map: textures.leatherBookCover, roughness: 0.65 }));
  bookCov.position.set(-0.38, 0.448, 0.08);
  bookCov.rotation.y = 0.22;
  const tblCandle = makeBrassCandlestick(textures, brassMat, 0.1);
  tblCandle.position.set(0.41, 0.43, -0.09);
  tableG.add(tApron, tDrawerKnob, tShelf, tTop, bookCov, tblCandle);
  g.add(tableG);

  // ── 6. BUILT-IN LIBRARY BOOKCASE, GRAMOPHONE NOOK & HALL TREE ──
  const bookcase = makeBuiltInBookcase(textures, walnutMat, deepWalnutMat, brassMat);
  bookcase.rotation.y = Math.PI / 2;
  bookcase.position.set(-hw + 0.25, FLOOR_Y, 1.2);
  g.add(bookcase);

  const gramophone = makeGramophoneCabinet(textures, walnutMat, deepWalnutMat, brassMat);
  gramophone.position.set(-2.8, FLOOR_Y, -2.3);
  gramophone.rotation.y = 0.62;
  g.add(gramophone);

  const endTbl = new THREE.Group();
  endTbl.position.set(1.52, RUG_TOP_Y, -1.24);
  const etLeg = makeTurnedFoot(0.56, 0.055, deepWalnutMat);
  const etTop = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.28, 0.04, 18), walnutMat);
  etTop.position.y = 0.56;
  const pLamp = makeParlourTableLamp(textures, brassMat);
  pLamp.position.y = 0.58;
  endTbl.add(etLeg, etTop, pLamp);
  g.add(endTbl);

  const hallTree = new THREE.Group();
  hallTree.position.set(2.96, FLOOR_Y, -2.68);
  const htBase = makeTurnedFoot(0.14, 0.22, deepWalnutMat);
  const htPole = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.044, 1.72, 10), deepWalnutMat);
  htPole.position.y = 0.88;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + 0.4;
    const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.18, 6), brassMat);
    peg.position.set(Math.cos(a) * 0.08, 1.62, Math.sin(a) * 0.08);
    peg.rotation.z = Math.PI * 0.36;
    peg.rotation.y = -a;
    hallTree.add(peg);
  }
  const scarfDrape = new THREE.Mesh(
    new THREE.BoxGeometry(0.09, 0.58, 0.045),
    new THREE.MeshStandardMaterial({ color: '#7a222e', roughness: 0.92 })
  );
  scarfDrape.position.set(0.12, 1.32, 0.04);
  scarfDrape.rotation.z = 0.12;
  hallTree.add(htBase, htPole, scarfDrape);
  g.add(hallTree);

  // ── 7. STORYBOOK DECORATED COTTAGE CHRISTMAS TREE (SE corner, clear of doorway!) ──
  const treeG = new THREE.Group();
  treeG.position.set(2.68, FLOOR_Y, 2.02);
  const skirt = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.78, 0.04, 22),
    new THREE.MeshStandardMaterial({ color: '#6b1c2a', roughness: 0.92 })
  );
  skirt.position.y = 0.02;
  const skirtTrim = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.018, 8, 26), brassMat);
  skirtTrim.rotation.x = Math.PI / 2;
  skirtTrim.position.y = 0.032;
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.12, 0.45, 8), deepWalnutMat);
  trunk.position.y = 0.24;
  treeG.add(skirt, skirtTrim, trunk);

  const pineHues = ['#15382c', '#1c4637', '#173e30', '#1f4c3b', '#1a4234'];
  const tierSpecs: Array<[number, number, number]> = [
    [0.72, 0.78, 0.58],
    [0.62, 0.72, 0.98],
    [0.5, 0.66, 1.36],
    [0.37, 0.56, 1.72],
    [0.24, 0.46, 2.02],
  ];
  tierSpecs.forEach(([tr, th, ty], ti) => {
    const tier = new THREE.Mesh(
      new THREE.ConeGeometry(tr, th, 11),
      new THREE.MeshStandardMaterial({ color: pineHues[ti], roughness: 0.88 })
    );
    tier.position.y = ty;
    tier.rotation.y = ti * 0.52;
    treeG.add(tier);
  });
  const fairyMat = new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffbd56', emissiveIntensity: 2.5 });
  const baubleCols = ['#7e1d2c', '#d4aa60', '#efe4ce'];
  for (let i = 0; i < 16; i++) {
    const u = i / 16;
    const a = u * Math.PI * 5.2;
    const r = 0.64 * (1 - u * 0.72) + 0.04;
    const y = 0.42 + u * 1.62;
    const bulb = new THREE.Mesh(
      new THREE.SphereGeometry(0.032, 7, 7),
      i % 2 === 0 ? fairyMat : new THREE.MeshStandardMaterial({ color: baubleCols[i % 3], roughness: 0.18, metalness: 0.65 })
    );
    bulb.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
    treeG.add(bulb);
  }
  const starTop = new THREE.Group();
  starTop.position.y = 2.32;
  const starMat = new THREE.MeshStandardMaterial({ color: '#fff2c4', emissive: '#ffbe52', emissiveIntensity: 1.9, metalness: 0.72, roughness: 0.22 });
  for (let i = 0; i < 4; i++) {
    const spk = new THREE.Mesh(new THREE.OctahedronGeometry(0.11, 0), starMat);
    spk.scale.set(0.28, 1.35, 0.28);
    spk.rotation.z = (i * Math.PI) / 4;
    starTop.add(spk);
  }
  addSoftGlow(starTop, textures, 0, 0, 0, 0.8, 0.44, '#ffd47e');
  treeG.add(starTop);

  const giftA = makeStorybookGift(0.36, 0.26, 0.34, '#7a1f2d', '#d4aa60');
  giftA.position.set(-0.34, 0.04, 0.28);
  giftA.rotation.y = 0.42;
  const giftB = makeStorybookGift(0.28, 0.2, 0.26, '#1b4235', '#efe3cb');
  giftB.position.set(0.22, 0.04, 0.36);
  giftB.rotation.y = -0.35;
  const giftC = makeStorybookGift(0.24, 0.17, 0.24, '#e5d6bb', '#7a1f2d');
  giftC.position.set(-0.08, 0.04, 0.42);
  giftC.rotation.y = 0.18;
  treeG.add(giftA, giftB, giftC);
  g.add(treeG);

  // ── 8. CENTRAL CHANDELIER & LAYERED CINEMATIC LIGHTING ──
  const chand = makeHearthChandelier(textures, ironMat, brassMat);
  chand.position.set(0, h - 0.14, 0);
  g.add(chand);

  // 1) Animated Fireplace Key Light (intensity animated live by villageBuilder.setFireplaceLevel)
  const fpLight = new THREE.PointLight('#ff8232', 12.5, 10.5, 1.75);
  fpLight.position.set(0, 0.95, 1.62);
  livingRefs.fireplaceLight = fpLight;
  g.add(fpLight);

  // 2) Soft Warm Chandelier / Table Lamp Pool illuminating beams & plaster ceiling
  const chandLight = new THREE.PointLight('#ffc880', 11.5, 10.5, 1.68);
  chandLight.position.set(0.15, 3.1, -0.15);
  g.add(chandLight);

  // 3) Cool Winter Moonlight Rim spilling gently in through the grand north arched window
  const windowMoon = new THREE.PointLight('#7ea8de', 7.8, 9.0, 1.68);
  windowMoon.position.set(1.52, 2.24, -2.55);
  g.add(windowMoon);
}
