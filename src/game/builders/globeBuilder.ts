import * as THREE from 'three';
import { TextureBundle } from '../textures';

export interface GlobeAssembly {
  root: THREE.Group;
  domeMesh: THREE.Mesh;
  parlorGroup: THREE.Group;
  setExteriorOpacity: (factor: number) => void;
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
    color: '#ffffff',
    map: textures.walnutDark,
    roughness: 0.34,
    metalness: 0.08,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: '#d4a359',
    roughness: 0.24,
    metalness: 0.88,
  });

  const antiqueBrassMat = new THREE.MeshStandardMaterial({
    color: '#a87c3b',
    roughness: 0.38,
    metalness: 0.78,
  });

  const velvetMat = new THREE.MeshPhysicalMaterial({
    color: '#6e1423',
    roughness: 0.76,
    metalness: 0.04,
    sheen: 0.9,
    sheenColor: new THREE.Color('#c83b54'),
    sheenRoughness: 0.42,
  });

  // 1. Ornate stepped antique walnut pedestal (LatheGeometry, y from -20.5 to -0.3)
  const baseProfile = [
    new THREE.Vector2(0, -20.6),
    new THREE.Vector2(43.2, -20.6),
    new THREE.Vector2(44.4, -19.2),
    new THREE.Vector2(43.4, -16.8),
    new THREE.Vector2(41.2, -15.2),
    new THREE.Vector2(38.6, -12.6),
    new THREE.Vector2(37.6, -8.2),
    new THREE.Vector2(38.4, -5.2),
    new THREE.Vector2(39.8, -3.4),
    new THREE.Vector2(39.4, -1.6),
    new THREE.Vector2(37.6, -0.3),
    new THREE.Vector2(34.5, -0.3),
    new THREE.Vector2(0, -0.3),
  ];
  const baseMesh = new THREE.Mesh(new THREE.LatheGeometry(baseProfile, 72), walnutMat);
  baseMesh.receiveShadow = true;
  root.add(baseMesh);

  // Horizontal turned bronze & brass molding rings matching the reference silhouette
  const ringSpecs = [
    { y: -1.35, r: 39.2, tube: 0.78, mat: brassMat },
    { y: -3.2, r: 39.85, tube: 0.62, mat: antiqueBrassMat },
    { y: -5.1, r: 38.45, tube: 0.42, mat: brassMat },
    { y: -13.1, r: 39.1, tube: 0.64, mat: antiqueBrassMat },
    { y: -16.2, r: 42.3, tube: 0.56, mat: brassMat },
    { y: -18.8, r: 44.1, tube: 0.92, mat: brassMat },
  ];
  for (const rs of ringSpecs) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(rs.r, rs.tube, 14, 72), rs.mat);
    ring.rotation.x = Math.PI / 2;
    ring.position.y = rs.y;
    root.add(ring);
  }

  // Ornate baroque brass scroll appliqués wrapping around the base cylinder
  const numScrolls = 8;
  for (let i = 0; i < numScrolls; i++) {
    // Skip exact front center where the velvet bow sits
    const ang = (i / numScrolls) * Math.PI * 2;
    if (Math.abs(Math.sin(ang)) < 0.3 && Math.cos(ang) > 0.8) continue;
    const sg = new THREE.Group();
    const r = 38.15;
    sg.position.set(Math.sin(ang) * r, -9.2, Math.cos(ang) * r);
    sg.rotation.y = ang;
    for (const s of [-1, 1]) {
      const curl = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.34, 8, 20, Math.PI * 1.25), brassMat);
      curl.position.set(s * 2.2, 0.15, 0.3);
      curl.rotation.z = s > 0 ? -0.45 : Math.PI + 0.45;
      sg.add(curl);
      const tear = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.24, 6, 16, Math.PI * 1.2), antiqueBrassMat);
      tear.position.set(s * 1.2, -1.65, 0.35);
      tear.rotation.z = s > 0 ? 1.0 : -1.0;
      sg.add(tear);
    }
    const diamond = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), brassMat);
    diamond.scale.set(0.85, 1.45, 0.45);
    diamond.position.z = 0.45;
    sg.add(diamond);
    root.add(sg);
  }

  // 2. Plush Burgundy Velvet Bow + Gold Snowflake Medallion Crest clasped at front center
  const bowGroup = new THREE.Group();
  bowGroup.position.set(0, -9.4, 38.8);

  // Sculpted ribbon band wrapping gently along sides behind bow
  const band = new THREE.Mesh(
    new THREE.TorusGeometry(38.15, 0.85, 8, 48, Math.PI * 0.46),
    velvetMat
  );
  band.rotation.x = Math.PI / 2;
  band.rotation.z = Math.PI * 0.27;
  band.position.set(0, 0, -38.8);
  bowGroup.add(band);

  // Sculpted billowing bow loops (double-pleated left & right using ExtrudeGeometry)
  const makePleatedLoop = (side: number) => {
    const loopG = new THREE.Group();
    const outerShape = new THREE.Shape();
    outerShape.moveTo(0, -1.8);
    outerShape.bezierCurveTo(side * 5.2, -3.4, side * 12.2, -6.2, side * 13.4, -0.4);
    outerShape.bezierCurveTo(side * 14.0, 4.8, side * 8.4, 6.2, side * 2.4, 3.2);
    outerShape.quadraticCurveTo(side * 0.6, 2.2, 0, 1.9);
    outerShape.closePath();

    const geo = new THREE.ExtrudeGeometry(outerShape, {
      depth: 2.3,
      bevelEnabled: true,
      bevelThickness: 0.75,
      bevelSize: 0.5,
      bevelSegments: 4,
      curveSegments: 20,
    });
    const mesh = new THREE.Mesh(geo, velvetMat);
    mesh.position.set(side * 1.4, -0.1, -0.4);
    mesh.rotation.y = side * -0.18;
    loopG.add(mesh);

    // Subtle darker shadow fold crease inside each loop
    const fold = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.85, 7.6, 10),
      new THREE.MeshStandardMaterial({ color: '#3b0811', roughness: 0.9 })
    );
    fold.rotation.z = side * 1.32;
    fold.position.set(side * 7.6, 0.2, 1.5);
    fold.scale.set(1, 1, 0.35);
    loopG.add(fold);
    return loopG;
  };
  bowGroup.add(makePleatedLoop(-1), makePleatedLoop(1));

  // Notched velvet ribbon tails draping proudly down OVER the flared lower brass molding
  const makeNotchedTail = (side: number) => {
    const s = new THREE.Shape();
    s.moveTo(side * 1.4, -1.4);
    s.quadraticCurveTo(side * 6.5, -5.2, side * 11.4, -10.8);
    // Crisp swallow-tail V notch
    s.lineTo(side * 7.6, -10.2);
    s.lineTo(side * 6.0, -12.6);
    s.quadraticCurveTo(side * 3.0, -7.2, side * 0.4, -2.2);
    s.closePath();
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: 1.25,
      bevelEnabled: true,
      bevelThickness: 0.42,
      bevelSize: 0.28,
      bevelSegments: 3,
    });
    const tail = new THREE.Mesh(geo, velvetMat);
    tail.position.set(0, -0.35, 3.35);
    tail.rotation.x = -0.32;
    return tail;
  };
  bowGroup.add(makeNotchedTail(-1), makeNotchedTail(1));

  // Center velvet knot pillow supporting the medallion crest
  const knot = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 3.7, 3.2, 22), velvetMat);
  knot.rotation.x = Math.PI / 2;
  knot.position.set(0, -0.1, 1.55);
  bowGroup.add(knot);

  // Gilded snowflake crest medallion embedded cleanly right at the bow center!
  const medRim = new THREE.Mesh(new THREE.TorusGeometry(4.35, 0.62, 16, 40), brassMat);
  medRim.position.set(0, -0.1, 3.35);
  const medDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(4.1, 4.1, 0.85, 40),
    new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: textures.medallion,
      roughness: 0.26,
      metalness: 0.65,
    })
  );
  medDisc.rotation.x = Math.PI / 2;
  medDisc.position.set(0, -0.1, 3.08);
  bowGroup.add(medRim, medDisc);

  // Tiny sculpted golden holly leaves/berries peeking underneath the bow
  for (const side of [-1, 1]) {
    const sprig = new THREE.Mesh(new THREE.ConeGeometry(0.95, 3.4, 6), antiqueBrassMat);
    sprig.position.set(side * 12.6, -7.8, -0.8);
    sprig.rotation.z = side * -1.15;
    sprig.scale.set(1, 1, 0.28);
    bowGroup.add(sprig);
  }
  root.add(bowGroup);

  // 3. Outer brass collar bezel gripping the spherical glass dome
  const rimCollar = new THREE.Mesh(new THREE.TorusGeometry(37.45, 0.96, 14, 72), brassMat);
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

        // Primary curved softbox window reflection (top-left sweeping highlight!)
        vec3 H1 = normalize(uSpecDir + V);
        float spec1 = pow(max(dot(N, H1), 0.0), 36.0) * 0.72;
        // Soft curved highlight crescent on upper left dome
        float crescent = smoothstep(0.45, 0.72, dot(N, normalize(vec3(-0.65, 0.62, 0.44)))) * pow(1.0 - ndotv, 1.4) * 0.34;

        // Warm secondary parlor candlelight bounce on right lower rim
        vec3 H2 = normalize(uSpecDir2 + V);
        float spec2 = pow(max(dot(N, H2), 0.0), 22.0) * 0.32;

        // Thick lower glass meniscus rim near the brass collar
        float bottomBand = smoothstep(-2.0, -9.5, vLocalPos.y) * 0.25;

        vec3 col = mix(uRimColor, uWarmTint, smoothstep(0.2, -0.5, N.y) * 0.45);
        col += vec3(0.96, 0.98, 1.0) * (spec1 + crescent + sharpRim * 0.8);
        col += uWarmTint * (spec2 + bottomBand * 0.55);

        float alpha = (0.04 + fresnel * 0.48 + sharpRim * 0.44 + spec1 * 0.65 + crescent * 0.85 + spec2 * 0.38 + bottomBand * 0.4) * uOpacity;
        gl_FragColor = vec4(col, clamp(alpha, 0.0, 0.9));
      }
    `,
  });

  const domeGeo = new THREE.SphereGeometry(40.9, isSoftwareGl ? 40 : 64, isSoftwareGl ? 28 : 48, 0, Math.PI * 2, 0, Math.PI * 0.64);
  const domeMesh = new THREE.Mesh(domeGeo, domeMat);
  domeMesh.position.y = 6.2;
  domeMesh.renderOrder = 25;
  root.add(domeMesh);

  // Subtle dark contact vignette shadow ring grounded on the static parlor tabletop
  const baseShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(118, 118),
    new THREE.MeshBasicMaterial({
      map: textures.contactShadow,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
    })
  );
  baseShadow.rotation.x = -Math.PI / 2;
  baseShadow.position.y = -20.4;

  // 5. Atmospheric Victorian Parlor Tabletop & Blurred Candlelit Backdrop (STRICTLY STATIC — never inside globe.root!)
  const parlorGroup = new THREE.Group();
  parlorGroup.name = 'evermore_static_parlor';
  parlorGroup.add(baseShadow);

  // Very wide circular dark walnut parlor table so edges recede softly into darkness
  const tableMat = new THREE.MeshStandardMaterial({
    color: '#d8b798',
    map: textures.walnutDark,
    roughness: 0.42,
    metalness: 0.06,
  });
  const tabletop = new THREE.Mesh(new THREE.CylinderGeometry(240, 240, 4, 64), tableMat);
  tabletop.position.set(0, -22.5, -18);
  tabletop.receiveShadow = true;
  parlorGroup.add(tabletop);

  // Soft out-of-focus glowing Victorian window panes in upper right background (matching reference!)
  const makeGlowPane = (x: number, y: number, z: number, w: number, h: number, op: number, col = '#ffbe66') => {
    const sp = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: textures.softGlow,
        color: col,
        transparent: true,
        opacity: op,
        depthWrite: false,
      })
    );
    sp.position.set(x, y, z);
    sp.scale.set(w, h, 1);
    parlorGroup.add(sp);
  };
  makeGlowPane(44, 52, -74, 34, 48, 0.46, '#f4a949');
  makeGlowPane(62, 50, -70, 26, 42, 0.34, '#ffca7a');
  makeGlowPane(-52, 46, -78, 30, 36, 0.2, '#8faed6');

  // Delicate holiday fairy-light bokeh orbs scattered softly around parlor background
  const bokehCoords = [
    [-64, 24, -62, 14, '#e8a64c', 0.35],
    [-46, 36, -68, 12, '#f0be74', 0.42],
    [-26, 56, -76, 16, '#8bb0dc', 0.28],
    [24, 62, -78, 14, '#f3c578', 0.38],
    [54, 26, -60, 13, '#e89d45', 0.44],
    [68, 12, -56, 11, '#f7c873', 0.36],
    [-68, 6, -54, 10, '#d88c3f', 0.28],
    [12, 16, -80, 15, '#e8a64c', 0.32],
    [-8, 68, -82, 12, '#a9c4e6', 0.34],
    [40, 14, -70, 10, '#ffd489', 0.38],
    [-34, 10, -72, 12, '#cf8841', 0.28],
  ] as const;

  for (const [bx, by, bz, bs, col, op] of bokehCoords) {
    makeGlowPane(bx, by, bz, bs * 1.9, bs * 1.9, op, col);
  }
  root.name = 'evermore_globe_moving_root';

  const setExteriorOpacity = (factor: number) => {
    const f = Math.max(0, Math.min(1, factor));
    domeUniforms.uOpacity.value = f;
    domeMesh.visible = f > 0.02;
    parlorGroup.visible = f > 0.05;
    baseShadow.visible = f > 0.05;
  };

  return { root, domeMesh, parlorGroup, setExteriorOpacity };
}
