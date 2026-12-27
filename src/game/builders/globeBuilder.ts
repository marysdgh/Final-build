import * as THREE from 'three';
import { TextureBundle } from '../textures';

export interface GlobeAssembly {
  root: THREE.Group;
  domeMesh: THREE.Mesh;
  parlorGroup: THREE.Group;
  setExteriorOpacity: (factor: number) => void;
  animateParlor: (time: number) => void;
}

/**
 * Reference-locked antique Victorian snow globe assembly matching EVERMORE_Visual_Reference.webp.
 * Features a Fresnel optical glass dome with curved top-left reflection sweep, turned walnut
 * & burnished bronze pedestal with baroque filigree scrolls, plush pleated burgundy velvet bow
 * clasping the gold snowflake medallion crest, and an atmospheric candlelit Victorian parlor backdrop.
 */
export function createSnowGlobeAssembly(textures: TextureBundle, isSoftwareGl: boolean): GlobeAssembly {
  const root = new THREE.Group();

  const walnutMat = new THREE.MeshStandardMaterial({
    color: '#c9b39d',
    map: textures.walnutDark,
    roughness: 0.42,
    metalness: 0.06,
  });

  // Refined champagne antique gold (never gaudy bright yellow!)
  const brassMat = new THREE.MeshStandardMaterial({
    color: '#cfb074',
    roughness: 0.28,
    metalness: 0.86,
  });

  const antiqueBrassMat = new THREE.MeshStandardMaterial({
    color: '#9f7b45',
    roughness: 0.42,
    metalness: 0.78,
  });

  // Deep cranberry-burgundy couture velvet with subtle physical sheen
  const velvetMat = new THREE.MeshPhysicalMaterial({
    color: '#6b1525',
    roughness: 0.82,
    metalness: 0.02,
    sheen: 1.0,
    sheenColor: new THREE.Color('#d24c66'),
    sheenRoughness: 0.46,
  });

  const velvetShadowMat = new THREE.MeshPhysicalMaterial({
    color: '#3e0914',
    roughness: 0.9,
    metalness: 0.02,
    sheen: 0.65,
    sheenColor: new THREE.Color('#8f243b'),
    sheenRoughness: 0.55,
  });

  const pineNeedlesMat = new THREE.MeshStandardMaterial({
    color: '#183d30',
    roughness: 0.86,
    metalness: 0.02,
  });

  const pineTipMat = new THREE.MeshStandardMaterial({
    color: '#235140',
    roughness: 0.84,
    metalness: 0.02,
  });

  const berryMat = new THREE.MeshStandardMaterial({
    color: '#a3162b',
    roughness: 0.3,
    metalness: 0.08,
  });

  const snowEdgeMat = new THREE.MeshStandardMaterial({
    color: '#e6effa',
    bumpMap: textures.snowBump,
    bumpScale: 0.08,
    roughness: 0.88,
    metalness: 0.02,
  });

  // Procedural tufted cranberry velvet waist texture with subtle champagne-gold filigree lattice
  const waistCanvas = document.createElement('canvas');
  waistCanvas.width = 1024;
  waistCanvas.height = 256;
  const wctx = waistCanvas.getContext('2d');
  if (wctx) {
    const wg = wctx.createLinearGradient(0, 0, 0, 256);
    wg.addColorStop(0, '#3a0a14');
    wg.addColorStop(0.22, '#621423');
    wg.addColorStop(0.5, '#781b2d');
    wg.addColorStop(0.78, '#5a1220');
    wg.addColorStop(1, '#310811');
    wctx.fillStyle = wg;
    wctx.fillRect(0, 0, 1024, 256);

    // Soft velvet weave grain
    for (let i = 0; i < 4200; i++) {
      const gx = (i * 197) % 1024;
      const gy = (i * 89) % 256;
      wctx.fillStyle = i % 2 === 0 ? 'rgba(255, 220, 226, 0.03)' : 'rgba(20, 2, 6, 0.045)';
      wctx.fillRect(gx, gy, 2, 2);
    }

    // Delicate gold-thread diamond couture stitching + tiny pinpoints
    wctx.strokeStyle = 'rgba(218, 186, 122, 0.24)';
    wctx.lineWidth = 1.6;
    const step = 64;
    for (let x = -64; x < 1088; x += step) {
      wctx.beginPath();
      wctx.moveTo(x, 0);
      wctx.lineTo(x + 128, 256);
      wctx.stroke();
      wctx.beginPath();
      wctx.moveTo(x + 128, 0);
      wctx.lineTo(x, 256);
      wctx.stroke();
    }
    wctx.fillStyle = 'rgba(229, 200, 138, 0.42)';
    for (let x = 0; x < 1024; x += step) {
      for (let y = 32; y < 256; y += 64) {
        wctx.beginPath();
        wctx.arc(x + ((y / 64) % 2 === 0 ? 0 : 32), y, 2.6, 0, Math.PI * 2);
        wctx.fill();
      }
    }

    // Subtle double gold border piping along top and bottom edge of velvet band
    wctx.strokeStyle = 'rgba(224, 194, 130, 0.55)';
    wctx.lineWidth = 4;
    wctx.beginPath();
    wctx.moveTo(0, 14);
    wctx.lineTo(1024, 14);
    wctx.moveTo(0, 242);
    wctx.lineTo(1024, 242);
    wctx.stroke();
  }
  const waistTex = new THREE.CanvasTexture(waistCanvas);
  waistTex.wrapS = THREE.RepeatWrapping;
  waistTex.repeat.set(3, 1);
  waistTex.colorSpace = THREE.SRGBColorSpace;
  const waistVelvetMat = new THREE.MeshPhysicalMaterial({
    map: waistTex,
    roughness: 0.8,
    metalness: 0.08,
    sheen: 0.92,
    sheenColor: new THREE.Color('#c8445c'),
    sheenRoughness: 0.48,
  });

  // 1. Stepped Victorian jewelry-box pedestal profile (walnut plinths + concave cranberry velvet waist)
  const baseProfile = [
    new THREE.Vector2(0, -19.6),
    new THREE.Vector2(43.2, -19.6),
    new THREE.Vector2(44.2, -18.8),
    new THREE.Vector2(44.0, -17.7),
    new THREE.Vector2(42.5, -17.0),
    new THREE.Vector2(42.7, -15.8),
    new THREE.Vector2(40.7, -14.7),
    new THREE.Vector2(38.9, -13.4),
    new THREE.Vector2(37.9, -12.1),
    new THREE.Vector2(37.45, -10.3),
    new THREE.Vector2(37.35, -7.2),
    new THREE.Vector2(37.95, -5.2),
    new THREE.Vector2(39.35, -3.65),
    new THREE.Vector2(39.65, -2.65),
    new THREE.Vector2(39.15, -1.6),
    new THREE.Vector2(38.25, -0.88),
    new THREE.Vector2(37.45, -0.32),
    new THREE.Vector2(34.5, -0.32),
    new THREE.Vector2(0, -0.32),
  ];
  const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(baseProfile, 96), walnutMat);
  baseMesh.receiveShadow = true;
  root.add(baseMesh);

  // Recessed plush cranberry-velvet couture drum wrapping the waist
  const velvetWaist = new THREE.Mesh(
    new THREE.CylinderGeometry(37.96, 38.04, 6.95, 96, 1, true),
    waistVelvetMat
  );
  velvetWaist.position.y = -8.72;
  root.add(velvetWaist);

  // Slim, refined antique champagne-gold molding rings (crisp stepped bevels, never chunky!)
  const ringSpecs = [
    { y: -0.92, r: 38.35, tube: 0.28, mat: brassMat },
    { y: -1.65, r: 39.25, tube: 0.34, mat: antiqueBrassMat },
    { y: -2.75, r: 39.7, tube: 0.42, mat: brassMat },
    { y: -3.72, r: 39.3, tube: 0.24, mat: antiqueBrassMat },
    { y: -5.22, r: 38.1, tube: 0.38, mat: brassMat },
    { y: -12.22, r: 38.12, tube: 0.42, mat: brassMat },
    { y: -13.45, r: 39.1, tube: 0.36, mat: antiqueBrassMat },
    { y: -15.65, r: 42.65, tube: 0.36, mat: brassMat },
    { y: -17.65, r: 44.05, tube: 0.48, mat: brassMat },
    { y: -18.88, r: 44.15, tube: 0.3, mat: antiqueBrassMat },
  ];
  for (const rs of ringSpecs) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rs.r, rs.tube, 14, 96), rs.mat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = rs.y;
    root.add(ring);
  }

  // Delicate champagne-gold pearl beading edging the glass bezel & lower waist seam
  const beadGeo = new THREE.SphereGeometry(0.28, 8, 6);
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const topBead = new THREE.Mesh(beadGeo, brassMat);
    topBead.position.set(Math.sin(a) * 38.95, -0.58, Math.cos(a) * 38.95);
    root.add(topBead);
    if (i % 2 === 0) {
      const botBead = new THREE.Mesh(beadGeo, antiqueBrassMat);
      botBead.scale.setScalar(0.88);
      botBead.position.set(Math.sin(a) * 38.48, -12.66, Math.cos(a) * 38.48);
      root.add(botBead);
    }
  }

  // Refined engraved antique brass frieze strip framing the lower flare
  const friezeCanvas = document.createElement('canvas');
  friezeCanvas.width = 1024;
  friezeCanvas.height = 64;
  const fctx = friezeCanvas.getContext('2d');
  if (fctx) {
    const bgGrad = fctx.createLinearGradient(0, 0, 0, 64);
    bgGrad.addColorStop(0, '#5a4220');
    bgGrad.addColorStop(0.32, '#c8a668');
    bgGrad.addColorStop(0.55, '#e6cc93');
    bgGrad.addColorStop(0.85, '#a88448');
    bgGrad.addColorStop(1, '#4c3618');
    fctx.fillStyle = bgGrad;
    fctx.fillRect(0, 0, 1024, 64);
    fctx.strokeStyle = 'rgba(54, 34, 12, 0.48)';
    fctx.lineWidth = 2;
    for (let x = 0; x < 1024; x += 64) {
      fctx.beginPath();
      fctx.arc(x + 32, 32, 9, 0, Math.PI * 2);
      fctx.stroke();
      fctx.beginPath();
      fctx.moveTo(x + 4, 32);
      fctx.quadraticCurveTo(x + 18, 12, x + 32, 16);
      fctx.quadraticCurveTo(x + 46, 12, x + 60, 32);
      fctx.stroke();
    }
  }
  const friezeTex = new THREE.CanvasTexture(friezeCanvas);
  friezeTex.wrapS = THREE.RepeatWrapping;
  friezeTex.repeat.set(4, 1);
  friezeTex.colorSpace = THREE.SRGBColorSpace;
  const friezeBand = new THREE.Mesh(
    new THREE.CylinderGeometry(38.18, 38.28, 0.92, 96, 1, true),
    new THREE.MeshStandardMaterial({ map: friezeTex, roughness: 0.34, metalness: 0.82 })
  );
  friezeBand.position.y = -4.62;
  root.add(friezeBand);

  // Sculpted dark walnut flutes along the flared lower plinth
  const fluteGeo = new THREE.CapsuleGeometry(0.36, 1.38, 4, 8);
  const darkWalnutFluteMat = new THREE.MeshStandardMaterial({
    color: '#2c1710',
    roughness: 0.48,
    metalness: 0.05,
  });
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const flute = new THREE.Mesh(fluteGeo, darkWalnutFluteMat);
    flute.position.set(Math.sin(a) * 40.75, -14.7, Math.cos(a) * 40.75);
    flute.rotation.y = a;
    flute.rotation.x = 0.62;
    root.add(flute);
  }

  // Carved low antique-gold scroll feet hugging the parlor tabletop
  const footGeo = new THREE.SphereGeometry(1.38, 14, 10);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + Math.PI / 6;
    const foot = new THREE.Mesh(footGeo, antiqueBrassMat);
    foot.scale.set(1.5, 0.38, 1.0);
    foot.position.set(Math.sin(a) * 42.6, -19.25, Math.cos(a) * 42.6);
    foot.rotation.y = a;
    root.add(foot);
  }

  // Helper: delicate sculpted antique-gold 6-point snowflake medallion appliqué
  const makeSnowflakeApplique = (scale = 1.0): THREE.Group => {
    const sf = new THREE.Group();
    const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), brassMat);
    core.scale.set(1, 1, 0.38);
    sf.add(core);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.35, 0.16), brassMat);
      arm.position.set(Math.sin(a) * 1.15, Math.cos(a) * 1.15, 0);
      arm.rotation.z = -a;
      const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), antiqueBrassMat);
      tip.scale.set(0.85, 1.15, 0.45);
      tip.position.set(Math.sin(a) * 2.35, Math.cos(a) * 2.35, 0);
      tip.rotation.z = -a;
      sf.add(arm, tip);
      for (const side of [-1, 1]) {
        const barb = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 0.12), brassMat);
        const bx = Math.sin(a) * 1.55 + Math.cos(a) * side * 0.28;
        const by = Math.cos(a) * 1.55 - Math.sin(a) * side * 0.28;
        barb.position.set(bx, by, 0);
        barb.rotation.z = -a + side * 0.68;
        sf.add(barb);
      }
    }
    sf.scale.setScalar(scale);
    return sf;
  };

  // Helper: delicate evergreen pine sprig with tiny ruby holly berries
  const makeEvergreenSprig = (scale = 1.0, flip = 1): THREE.Group => {
    const sg = new THREE.Group();
    const stem = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0, 0),
          new THREE.Vector3(flip * 2.4, 0.35, 0.28),
          new THREE.Vector3(flip * 5.2, 0.15, 0.55),
          new THREE.Vector3(flip * 7.6, -0.45, 0.45),
        ]),
        12,
        0.15,
        6,
        false
      ),
      new THREE.MeshStandardMaterial({ color: '#3b2416', roughness: 0.9 })
    );
    sg.add(stem);

    for (let i = 0; i < 8; i++) {
      const t = i / 7;
      const sx = flip * (0.9 + t * 6.4);
      const sy = Math.sin(t * Math.PI) * 0.36 - t * 0.2;
      const sz = 0.22 + Math.sin(t * Math.PI) * 0.32;
      for (const side of [-1, 1]) {
        const needle = new THREE.Mesh(
          new THREE.ConeGeometry(0.46 * (1 - t * 0.38), 2.15 * (1 - t * 0.26), 5),
          (i + (side > 0 ? 1 : 0)) % 2 === 0 ? pineNeedlesMat : pineTipMat
        );
        needle.position.set(sx, sy + side * 0.68, sz + 0.14);
        needle.rotation.z = flip * (-1.05 + side * -0.58) + side * 0.18;
        needle.rotation.x = 0.16;
        needle.scale.set(0.75, 1, 0.36);
        sg.add(needle);
      }
    }

    // Subtle tiny holly berry triad at sprig base
    const berryOffsets = [
      [flip * 1.15, 0.25, 0.85],
      [flip * 1.65, -0.15, 0.92],
      [flip * 1.55, 0.55, 0.78],
    ];
    for (const [bx, by, bz] of berryOffsets) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.44, 10, 8), berryMat);
      b.position.set(bx, by, bz);
      sg.add(b);
    }

    // Tiny soft frosting whisper atop one outer tip
    const frost = new THREE.Mesh(new THREE.SphereGeometry(0.55, 8, 6), snowEdgeMat);
    frost.scale.set(1.6, 0.42, 0.7);
    frost.position.set(flip * 4.4, 0.72, 0.62);
    sg.add(frost);

    sg.scale.setScalar(scale);
    return sg;
  };

  // Symmetrical delicate snowflake appliqués & botanical side accents around the velvet waist
  const waistAngles = [
    Math.PI * 0.24,
    Math.PI * 0.5,
    Math.PI * 0.76,
    Math.PI,
    Math.PI * 1.24,
    Math.PI * 1.5,
    Math.PI * 1.76,
  ];
  for (let i = 0; i < waistAngles.length; i++) {
    const ang = waistAngles[i];
    const ornament = new THREE.Group();
    const r = 38.2;
    ornament.position.set(Math.sin(ang) * r, -8.72, Math.cos(ang) * r);
    ornament.rotation.y = ang;
    // Framed delicate antique-gold snowflake medallion
    const sf = makeSnowflakeApplique(i % 2 === 0 ? 0.95 : 0.78);
    sf.position.z = 0.22;
    ornament.add(sf);
    const frameRing = new THREE.Mesh(new THREE.TorusGeometry(i % 2 === 0 ? 2.48 : 2.08, 0.14, 8, 28), antiqueBrassMat);
    frameRing.position.z = 0.14;
    ornament.add(frameRing);
    // Flanking evergreen sprigs on side hero medallions
    if (Math.abs(Math.cos(ang)) < 0.75 && i % 2 === 0) {
      const sL = makeEvergreenSprig(0.76, -1);
      sL.position.set(-2.35, -0.35, 0.05);
      const sR = makeEvergreenSprig(0.76, 1);
      sR.position.set(2.35, -0.35, 0.05);
      ornament.add(sL, sR);
    }
    root.add(ornament);
  }

  // Soft natural snow drifts tucked along selected ledges of the upper collar
  const driftSpecs: Array<[number, number, number]> = [
    [0.14, 1.35, 0.42],
    [0.52, 1.9, 0.52],
    [-0.48, 1.75, 0.48],
    [1.18, 2.25, 0.55],
    [-1.25, 2.05, 0.5],
    [2.15, 2.4, 0.54],
    [-2.2, 2.15, 0.48],
    [2.95, 1.85, 0.46],
  ];
  for (const [ang, len, thick] of driftSpecs) {
    const segCount = 5;
    for (let j = 0; j < segCount; j++) {
      const f = j / (segCount - 1) - 0.5;
      const a = ang + f * (len / 39);
      const puff = new THREE.Mesh(new THREE.SphereGeometry(thick * (1 - Math.abs(f) * 0.45), 10, 8), snowEdgeMat);
      puff.scale.set(2.2, 0.65, 1.35);
      puff.position.set(Math.sin(a) * 38.75, -0.78 + Math.cos(f * Math.PI) * 0.14, Math.cos(a) * 38.75);
      puff.rotation.y = a;
      root.add(puff);
    }
  }

  // 2. Christmas Couture Oversized Velvet Bow + Gold Piping + Evergreen Sprigs + Snowflake Medallion Crest
  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, -8.85, 38.45);

  // Soft velvet ribbon band wrapping snugly behind bow with twin gold edge trims
  const band = new THREE.Mesh(
    new THREE.TorusGeometry(38.12, 0.72, 10, 64, Math.PI * 0.48),
    velvetMat
  );
  band.rotation.x = Math.PI / 2;
  band.rotation.z = Math.PI * 0.26;
  band.position.set(0, 0, -38.45);
  bowGroup.add(band);
  for (const edgeY of [-0.66, 0.66]) {
    const bandTrim = new THREE.Mesh(
      new THREE.TorusGeometry(38.48, 0.1, 6, 64, Math.PI * 0.48),
      brassMat
    );
    bandTrim.rotation.x = Math.PI / 2;
    bandTrim.rotation.z = Math.PI * 0.26;
    bandTrim.position.set(0, edgeY, -38.45);
    bowGroup.add(bandTrim);
  }

  // Lush evergreen pine boughs & holly berries fanning visibly around the couture bow ears
  const bowSprigL = makeEvergreenSprig(1.75, -1);
  bowSprigL.position.set(-7.6, 2.35, -0.35);
  bowSprigL.rotation.z = -0.36;
  const bowSprigR = makeEvergreenSprig(1.75, 1);
  bowSprigR.position.set(7.6, 2.35, -0.35);
  bowSprigR.rotation.z = 0.36;
  const bowSprigDownL = makeEvergreenSprig(1.45, -1);
  bowSprigDownL.position.set(-8.2, -2.5, 0.05);
  bowSprigDownL.rotation.z = 0.35;
  const bowSprigDownR = makeEvergreenSprig(1.45, 1);
  bowSprigDownR.position.set(8.2, -2.5, 0.05);
  bowSprigDownR.rotation.z = -0.35;
  bowGroup.add(bowSprigL, bowSprigR, bowSprigDownL, bowSprigDownR);

  // Sculpted double-pleated couture bow loops with gold-piped edges & deep inner fold shadows
  const makePleatedLoop = (side: number) => {
    const loopG = new THREE.Group();
    const outerShape = new THREE.Shape();
    outerShape.moveTo(0, -1.65);
    outerShape.bezierCurveTo(side * 4.8, -3.2, side * 11.4, -5.8, side * 12.6, -0.4);
    outerShape.bezierCurveTo(side * 13.2, 4.4, side * 7.8, 5.8, side * 2.2, 2.9);
    outerShape.quadraticCurveTo(side * 0.5, 2.0, 0, 1.75);
    outerShape.closePath();

    const geo = new THREE.ExtrudeGeometry(outerShape, {
      depth: 2.35,
      bevelEnabled: true,
      bevelThickness: 0.72,
      bevelSize: 0.48,
      bevelSegments: 5,
      curveSegments: 24,
    });
    const mesh = new THREE.Mesh(geo, velvetMat);
    mesh.position.set(side * 1.25, 0, -0.35);
    mesh.rotation.y = side * -0.2;
    loopG.add(mesh);

    // Secondary tucked inner satin-velvet puff for lush multi-layered fullness
    const innerCurvePts = [
      new THREE.Vector3(side * 2.0, -0.5, 1.4),
      new THREE.Vector3(side * 6.8, -1.35, 2.15),
      new THREE.Vector3(side * 10.6, 0.0, 0.85),
      new THREE.Vector3(side * 6.8, 1.65, 2.1),
      new THREE.Vector3(side * 2.0, 0.65, 1.4),
    ];
    const innerFold = new THREE.Mesh(
      new THREE.TubeGeometry(new THREE.CatmullRomCurve3(innerCurvePts, true), 28, 0.58, 10, true),
      velvetShadowMat
    );
    loopG.add(innerFold);

    // Delicate antique-gold piping tracing the outer lip of the ribbon loop!
    const topPipe = new THREE.TubeGeometry(
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(side * 1.4, 2.2, 2.35),
        new THREE.Vector3(side * 6.0, 4.95, 1.9),
        new THREE.Vector3(side * 11.7, 3.35, 0.75),
        new THREE.Vector3(side * 13.8, -0.35, 0.15),
        new THREE.Vector3(side * 11.4, -4.45, 0.65),
        new THREE.Vector3(side * 6.0, -3.65, 1.85),
        new THREE.Vector3(side * 1.4, -1.9, 2.35),
      ]),
      32,
      0.22,
      8,
      false
    );
    loopG.add(new THREE.Mesh(topPipe, brassMat));
    return loopG;
  };
  bowGroup.add(makePleatedLoop(-1), makePleatedLoop(1));

  // Softly draped notched ribbon tails curving smoothly over the lower gold moldings with gold edge trim
  const makeNotchedTail = (side: number) => {
    const tg = new THREE.Group();
    const s = new THREE.Shape();
    s.moveTo(side * 1.35, -1.2);
    s.quadraticCurveTo(side * 5.8, -4.8, side * 10.6, -10.2);
    s.lineTo(side * 7.2, -9.55);
    s.lineTo(side * 5.6, -11.9);
    s.quadraticCurveTo(side * 2.8, -6.9, side * 0.45, -2.0);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 1.05,
      bevelEnabled: true,
      bevelThickness: 0.36,
      bevelSize: 0.24,
      bevelSegments: 4,
    });
    const tail = new THREE.Mesh(geo, velvetMat);
    tail.position.set(0, -0.25, 3.05);
    tail.rotation.x = -0.32;
    tg.add(tail);

    // Subtle gold piping down outer edge of swallow-tail ribbon
    const outerPipe = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 1.55, -1.35, 3.85),
          new THREE.Vector3(side * 6.0, -4.55, 4.95),
          new THREE.Vector3(side * 10.55, -9.25, 6.2),
        ]),
        16,
        0.13,
        6,
        false
      ),
      brassMat
    );
    const innerPipe = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(side * 0.65, -2.05, 3.85),
          new THREE.Vector3(side * 3.1, -6.45, 5.2),
          new THREE.Vector3(side * 5.6, -10.85, 6.65),
        ]),
        16,
        0.12,
        6,
        false
      ),
      brassMat
    );
    tg.add(outerPipe, innerPipe);
    return tg;
  };
  bowGroup.add(makeNotchedTail(-1), makeNotchedTail(1));

  // Cinched pleated velvet knot cradling the antique-gold snowflake medallion
  const knot = new THREE.Mesh(new THREE.CylinderGeometry(3.85, 3.65, 3.0, 26), velvetMat);
  knot.rotation.x = Math.PI / 2;
  knot.position.set(0, -0.05, 1.55);
  bowGroup.add(knot);
  const knotRing = new THREE.Mesh(new THREE.TorusGeometry(3.98, 0.22, 10, 36), antiqueBrassMat);
  knotRing.position.set(0, -0.05, 2.75);
  bowGroup.add(knotRing);

  // Gilded snowflake crest medallion embedded cleanly right at the bow center
  const medRim = new THREE.Mesh(new THREE.TorusGeometry(4.15, 0.48, 16, 48), brassMat);
  medRim.position.set(0, -0.05, 3.25);
  const medDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(3.92, 3.92, 0.78, 48),
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: textures.medallion,
      roughness: 0.26,
      metalness: 0.68,
    })
  );
  medDisc.rotation.x = Math.PI / 2;
  medDisc.position.set(0, -0.05, 3.02);
  bowGroup.add(medRim, medDisc);

  root.add(bowGroup);

  // 3. Slim beveled antique-gold bezel collar gripping the spherical glass dome
  const rimCollar = new THREE.Mesh(new THREE.TorusGeometry(37.45, 0.78, 16, 96), brassMat);
  rimCollar.rotation.x = Math.PI / 2;
  rimCollar.position.y = -0.35;
  root.add(rimCollar);

  // 4. Optical Crystal Glass Dome using custom Fresnel Rim + Curved Highlight Shader
  // Keeps the interior village razor-sharp & vibrant while giving unmistakable thick spherical glass!
  const domeUniforms = {
    uOpacity: { value: 1.0 },
    uRimColor: { value: new THREE.Color('#c9e4ff') },
    uWarmTint: { value: new THREE.Color('#ffd391') },
    uSpecDir: { value: new THREE.Vector3(-0.56, 0.64, 0.52).normalize() },
    uSpecDir2: { value: new THREE.Vector3(0.66, 0.28, 0.69).normalize() },
  };
  const domeMat = new THREE.ShaderMaterial({
    uniforms: domeUniforms,
    transparent: true,
    depthWrite: false,
    side: THREE.FrontSide,
    blending: THREE.NormalBlending,
    vertexShader: `
      varying vec3 vNormalW;
      varying vec3 vViewDirW;
      varying vec3 vLocalPos;
      void main() {
        vLocalPos = position;
        vec4 worldPos = modelMatrix * vec4(position, 1.0);
        vNormalW = normalize(mat3(modelMatrix) * normal);
        vViewDirW = normalize(cameraPosition - worldPos.xyz);
        gl_Position = projectionMatrix * viewMatrix * worldPos;
      }
    `,
    fragmentShader: `
      uniform float uOpacity;
      uniform vec3 uRimColor;
      uniform vec3 uWarmTint;
      uniform vec3 uSpecDir;
      uniform vec3 uSpecDir2;
      varying vec3 vNormalW;
      varying vec3 vViewDirW;
      varying vec3 vLocalPos;
      void main() {
        vec3 N = normalize(vNormalW);
        vec3 V = normalize(vViewDirW);
        float ndotv = max(dot(N, V), 0.0);
        float fresnel = pow(1.0 - ndotv, 2.8);
        float sharpRim = pow(1.0 - ndotv, 6.2);

        // Primary curved snowy window reflection (top-left sweeping highlight)
        vec3 H1 = normalize(uSpecDir + V);
        float spec1 = pow(max(dot(N, H1), 0.0), 42.0) * 0.78;
        // Soft curved highlight crescent on upper left dome
        float crescent = smoothstep(0.42, 0.72, dot(N, normalize(vec3(-0.65, 0.62, 0.44)))) * pow(1.0 - ndotv, 1.35) * 0.36;

        // Warm amber fireplace glow reflection along right and lower-right rim
        vec3 H2 = normalize(uSpecDir2 + V);
        float spec2 = pow(max(dot(N, H2), 0.0), 22.0) * 0.52;
        vec3 H3 = normalize(normalize(vec3(-0.72, 0.14, 0.68)) + V);
        float spec3 = pow(max(dot(N, H3), 0.0), 28.0) * 0.24;

        // Thick lower glass meniscus rim near the brass collar
        float bottomBand = smoothstep(-2.0, -9.5, vLocalPos.y) * 0.28;

        vec3 col = mix(uRimColor, uWarmTint, smoothstep(0.18, -0.52, N.y) * 0.56);
        col += vec3(0.95, 0.98, 1.0) * (spec1 + crescent + sharpRim * 0.78);
        col += uWarmTint * (spec2 + spec3 + bottomBand * 0.62);

        float alpha = (0.04 + fresnel * 0.48 + sharpRim * 0.44 + spec1 * 0.66 + crescent * 0.78 + spec2 * 0.46 + spec3 * 0.26 + bottomBand * 0.40) * uOpacity;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.92));
      }
    `,
  });

  const domeGeo = new THREE.SphereGeometry(40.9, isSoftwareGl ? 40 : 64, isSoftwareGl ? 28 : 48, 0, Math.PI * 2, 0, Math.PI * 0.64);
  const domeMesh = new THREE.Mesh(domeGeo, domeMat);
  domeMesh.position.y = 6.2;
  domeMesh.renderOrder = 25;
  root.add(domeMesh);

  // Rich elliptical contact shadow grounding the pedestal firmly onto the parlor tabletop photo
  const baseShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(156, 132),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      opacity: 0.98,
      depthWrite: false,
    })
  );
  baseShadow.rotation.x = -Math.PI / 2;
  baseShadow.position.set(0, -19.52, -2);

  // 5. Minimal Luxury Backdrop (STRICTLY STATIC — never inside globe.root!)
  // Absolute Table Rule: the snow globe is the ONLY object on the clean dark walnut tabletop.
  // Background contains ONLY one softly out-of-focus warm fireplace with restrained golden bokeh.
  const parlorGroup = new THREE.Group();
  parlorGroup.name = 'evermore_static_parlor';
  parlorGroup.add(baseShadow);

  // Clean dark walnut tabletop (hidden when 360 Alpine landing scene renders its own table)
  const tableMat = new THREE.MeshStandardMaterial({
    color: '#6b4d37',
    map: textures.walnutDark,
    roughness: 0.28,
    metalness: 0.1,
  });
  const tabletop = new THREE.Mesh(new THREE.CylinderGeometry(245, 245, 4, 64), tableMat);
  tabletop.position.set(0, -22.5, -18);
  tabletop.receiveShadow = true;
  tabletop.visible = false;
  parlorGroup.add(tabletop);

  // Restrained warm hearth reflection sheen on the polished walnut surface behind & beneath the globe
  const tableBounce = new THREE.Mesh(
    new THREE.PlaneGeometry(180, 130),
    new THREE.MeshBasicMaterial({
      map: textures.softGlow,
      color: '#cf9552',
      transparent: true,
      opacity: 0.13,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  tableBounce.rotation.x = -Math.PI / 2;
  tableBounce.position.set(0, -20.36, -12);
  parlorGroup.add(tableBounce);

  const makeGlowPane = (x: number, y: number, z: number, w: number, h: number, op: number, col: string, name?: string) => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: textures.softGlow,
        color: col,
        transparent: true,
        opacity: op,
        depthWrite: false,
      })
    );
    if (name) sp.name = name;
    sp.position.set(x, y, z);
    sp.scale.set(w, h, 1);
    parlorGroup.add(sp);
    return sp;
  };

  // Legacy parlor backdrop slab kept invisible so the 360 Alpine night sky dome shows through
  const backWallMat = new THREE.MeshStandardMaterial({
    color: '#1b1411',
    roughness: 0.94,
    metalness: 0.02,
  });
  const backWall = new THREE.Mesh(new THREE.PlaneGeometry(420, 220), backWallMat);
  backWall.position.set(0, 52, -162);
  backWall.visible = false;
  parlorGroup.add(backWall);

  const wallWarmWash = makeGlowPane(0, 22, -156, 260, 170, 0.22, '#4a2e1e', 'evermore_wall_wash');
  wallWarmWash.renderOrder = -2;
  wallWarmWash.visible = false;

  // ── SINGLE SOFTLY OUT-OF-FOCUS TRADITIONAL FIREPLACE ──
  // Layered soft translucent forms avoid crisp hard edges so the hearth reads as gentle cinematic bokeh.
  const fireplace = new THREE.Group();
  fireplace.name = 'evermore_fireplace';
  fireplace.position.set(42, -20.4, -142);
  fireplace.rotation.y = -0.18;

  // Soft dark carved surround fading into the chocolate wall
  const surroundMat = new THREE.MeshStandardMaterial({
    color: '#2c1f19',
    roughness: 0.95,
    metalness: 0.02,
    transparent: true,
    opacity: 0.72,
  });
  const surroundBody = new THREE.Mesh(new THREE.BoxGeometry(92, 68, 6), surroundMat);
  surroundBody.position.set(0, 34, 0);
  const surroundMantle = new THREE.Mesh(
    new THREE.BoxGeometry(106, 6.5, 11),
    new THREE.MeshStandardMaterial({
      color: '#3a2921',
      roughness: 0.88,
      transparent: true,
      opacity: 0.68,
    })
  );
  surroundMantle.position.set(0, 69, 2.5);
  const fireboxDark = new THREE.Mesh(
    new THREE.PlaneGeometry(54, 44),
    new THREE.MeshBasicMaterial({ color: '#140b08', transparent: true, opacity: 0.85 })
  );
  fireboxDark.position.set(0, 24, 3.2);
  fireplace.add(surroundBody, surroundMantle, fireboxDark);
  fireplace.visible = false;
  parlorGroup.add(fireplace);

  // Soft blurred glowing fire plumes inside the hearth (no harsh geometry cones or crisp edges)
  const fireOuterGlow = makeGlowPane(42, 4, -133, 128, 96, 0.34, '#c97834', 'evermore_fireplace_glow');
  fireOuterGlow.renderOrder = -1;
  const fireHeartA = makeGlowPane(40, 2, -132, 62, 52, 0.42, '#e89d46', 'evermore_fireplace_heart_a');
  fireHeartA.renderOrder = -1;
  const fireHeartB = makeGlowPane(45, -1, -131, 38, 34, 0.36, '#ffd282', 'evermore_fireplace_heart_b');
  fireHeartB.renderOrder = -1;
  // Soft distant warm ember balance echoing softly on the far left of the room
  const ambientBalanceGlow = makeGlowPane(-52, 16, -148, 120, 90, 0.14, '#7d4d2c');
  ambientBalanceGlow.renderOrder = -2;

  // Very restrained distant golden Christmas lights / soft bokeh orbs
  const bokehOrbs: Array<{ sprite: THREE.Sprite; baseOp: number; phase: number }> = [];
  const bokehSpecs: Array<[number, number, number, number, number, string]> = [
    [-82, 58, -146, 20, 0.16, '#e5c17d'],
    [-64, 40, -144, 15, 0.18, '#d9ab64'],
    [-92, 26, -148, 22, 0.13, '#caa05f'],
    [-46, 68, -149, 14, 0.15, '#f0d295'],
    [76, 62, -144, 22, 0.19, '#e6be78'],
    [94, 42, -146, 17, 0.21, '#dca75e'],
    [62, 50, -145, 13, 0.16, '#f2d396'],
    [104, 20, -148, 18, 0.14, '#c9934c'],
    [22, 74, -150, 14, 0.13, '#e8c484'],
    [-16, 78, -151, 16, 0.11, '#d8b474'],
  ];
  for (let i = 0; i < bokehSpecs.length; i++) {
    const [bx, by, bz, bs, bop, bcol] = bokehSpecs[i];
    const sp = makeGlowPane(bx, by, bz, bs, bs, bop, bcol);
    sp.renderOrder = -1;
    bokehOrbs.push({ sprite: sp, baseOp: bop, phase: i * 1.15 });
  }

  // Very restrained atmospheric golden motes drifting lazily in the warm background air
  const moteCount = isSoftwareGl ? 16 : 28;
  const motePos = new Float32Array(moteCount * 3);
  for (let i = 0; i < moteCount; i++) {
    motePos[i * 3] = Math.sin(i * 19.3) * 95;
    motePos[i * 3 + 1] = -8 + (i / moteCount) * 86;
    motePos[i * 3 + 2] = -60 - (i % 7) * 11;
  }
  const moteGeo = new THREE.BufferGeometry();
  moteGeo.setAttribute('position', new THREE.BufferAttribute(motePos, 3));
  const motePoints = new THREE.Points(
    moteGeo,
    new THREE.PointsMaterial({
      map: textures.softGlow,
      color: '#f2d29a',
      size: 2.4,
      transparent: true,
      opacity: 0.24,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  parlorGroup.add(motePoints);
  // Hide legacy parlor ambient sprites when superseded by landingSceneBuilder
  tableBounce.visible = false;
  fireOuterGlow.visible = false;
  fireHeartA.visible = false;
  fireHeartB.visible = false;
  ambientBalanceGlow.visible = false;
  motePoints.visible = false;
  for (const orb of bokehOrbs) orb.sprite.visible = false;

  root.name = 'evermore_globe_moving_root';

  const setExteriorOpacity = (factor: number) => {
    const f = Math.max(0, Math.min(1, factor));
    domeUniforms.uOpacity.value = f;
    domeMesh.visible = f > 0.02;
    parlorGroup.visible = f > 0.05;
    baseShadow.visible = f > 0.05;
  };

  const animateParlor = (time: number) => {
    if (!parlorGroup.visible) return;
    const waveA = Math.sin(time * 5.2) * 0.045 + Math.sin(time * 8.7) * 0.025;
    const waveB = Math.cos(time * 6.4) * 0.05 + Math.sin(time * 10.1) * 0.025;
    (fireOuterGlow.material as THREE.SpriteMaterial).opacity = 0.32 + waveA;
    (fireHeartA.material as THREE.SpriteMaterial).opacity = 0.4 + waveB;
    (fireHeartB.material as THREE.SpriteMaterial).opacity = 0.34 + waveA * 1.2;
    fireHeartA.scale.set(62 + waveA * 38, 52 + waveB * 46, 1);
    fireHeartB.scale.set(38 + waveB * 28, 34 + waveA * 34, 1);
    (tableBounce.material as THREE.MeshBasicMaterial).opacity = 0.12 + waveA * 0.45;
    for (let i = 0; i < bokehOrbs.length; i++) {
      const orb = bokehOrbs[i];
      (orb.sprite.material as THREE.SpriteMaterial).opacity =
        orb.baseOp + Math.sin(time * 1.45 + orb.phase) * 0.045;
    }
    motePoints.position.y = Math.sin(time * 0.35) * 1.8;
  };

  return { root, domeMesh, parlorGroup, setExteriorOpacity, animateParlor };
}
