import * as THREE from 'three';

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function finalizeTexture(canvas: HTMLCanvasElement, repeatX = 1, repeatY = 1, srgb = true): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed: number): () => number {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export interface TextureBundle {
  cobble: THREE.CanvasTexture;
  cobbleBump: THREE.CanvasTexture;
  snowBump: THREE.CanvasTexture;
  woodFloor: THREE.CanvasTexture;
  walnutDark: THREE.CanvasTexture;
  roofSlate: THREE.CanvasTexture;
  stoneWall: THREE.CanvasTexture;
  stoneBump: THREE.CanvasTexture;
  brickWall: THREE.CanvasTexture;
  pondIce: THREE.CanvasTexture;
  windowLit: THREE.CanvasTexture;
  windowArched: THREE.CanvasTexture;
  clockFace: THREE.CanvasTexture;
  awningRed: THREE.CanvasTexture;
  awningGreen: THREE.CanvasTexture;
  medallion: THREE.CanvasTexture;
  hearthRug: THREE.CanvasTexture;
  paperMap: THREE.CanvasTexture;
  softGlow: THREE.CanvasTexture;
  snowflakeSprite: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  dispose: () => void;
}

export function createTextureBundle(): TextureBundle {
  const rand = seededRand(20261225);

  // 1. Rich twilight cobblestone with warm bronze reflections & snowy dark mortar
  const [cobC, cobCtx] = makeCanvas(512, 512);
  const [cobBC, cobBCtx] = makeCanvas(512, 512);
  cobCtx.fillStyle = '#2d3340';
  cobCtx.fillRect(0, 0, 512, 512);
  cobBCtx.fillStyle = '#181818';
  cobBCtx.fillRect(0, 0, 512, 512);

  const cRows = 12;
  const rh = 512 / cRows;
  for (let r = 0; r < cRows; r++) {
    const cCols = 8;
    const cw = 512 / cCols;
    const offset = (r % 2 === 0 ? 0 : cw / 2) + (rand() - 0.5) * 6;
    for (let c = -1; c <= cCols + 1; c++) {
      const jitterW = (rand() - 0.5) * 5;
      const jitterH = (rand() - 0.5) * 3;
      const x = c * cw + offset + 4;
      const y = r * rh + 4;
      const w = cw - 8 + jitterW;
      const h = rh - 8 + jitterH;

      // Subtle mix of cool slate-grey, warm taupe, and plum-grey stones like the reference
      const tintPick = rand();
      const base = 74 + Math.floor(rand() * 34);
      let cr = base;
      let cg = base - 2;
      let cb = base + 8;
      if (tintPick > 0.65) {
        cr += 18;
        cg += 8;
        cb -= 4;
      } else if (tintPick < 0.25) {
        cr -= 8;
        cg -= 4;
        cb += 16;
      }

      const grad = cobCtx.createLinearGradient(x, y, x, y + h);
      grad.addColorStop(0, `rgb(${cr + 16}, ${cg + 14}, ${cb + 16})`);
      grad.addColorStop(0.55, `rgb(${cr}, ${cg}, ${cb})`);
      grad.addColorStop(1, `rgb(${cr - 18}, ${cg - 18}, ${cb - 14})`);
      cobCtx.fillStyle = grad;
      cobCtx.beginPath();
      cobCtx.roundRect(x, y, w, h, 9);
      cobCtx.fill();

      // Occasional snow dust tucked into top edges of stones
      if (rand() > 0.45) {
        cobCtx.strokeStyle = 'rgba(206, 222, 240, 0.36)';
        cobCtx.lineWidth = 2.6;
        cobCtx.beginPath();
        cobCtx.moveTo(x + 5, y + 2);
        cobCtx.lineTo(x + w - 5, y + 2);
        cobCtx.stroke();
      }

      const bv = 165 + Math.floor(rand() * 55);
      cobBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      cobBCtx.beginPath();
      cobBCtx.roundRect(x + 1, y + 1, w - 2, h - 2, 8);
      cobBCtx.fill();
    }
  }
  const cobble = finalizeTexture(cobC, 3, 3, true);
  const cobbleBump = finalizeTexture(cobBC, 3, 3, false);

  // 2. Sculpted snow grain bump map
  const [snC, snCtx] = makeCanvas(256, 256);
  snCtx.fillStyle = '#808080';
  snCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 65; i++) {
    const x = rand() * 256;
    const y = rand() * 256;
    const rr = 14 + rand() * 34;
    const dg = snCtx.createRadialGradient(x, y, 1, x, y, rr);
    const v = 105 + Math.floor(rand() * 65);
    dg.addColorStop(0, `rgba(${v},${v},${v},0.35)`);
    dg.addColorStop(1, 'rgba(128,128,128,0)');
    snCtx.fillStyle = dg;
    snCtx.fillRect(x - rr, y - rr, rr * 2, rr * 2);
  }
  for (let i = 0; i < 1600; i++) {
    const v = 110 + Math.floor(rand() * 75);
    snCtx.fillStyle = `rgb(${v},${v},${v})`;
    snCtx.fillRect(rand() * 256, rand() * 256, 1.5, 1.5);
  }
  const snowBump = finalizeTexture(snC, 6, 6, false);

  // 3. Dark slate scalloped roof shingles
  const [rfC, rfCtx] = makeCanvas(256, 256);
  rfCtx.fillStyle = '#1d222d';
  rfCtx.fillRect(0, 0, 256, 256);
  const shRows = 10;
  const shH = 256 / shRows;
  for (let r = 0; r < shRows; r++) {
    const shCols = 8;
    const shW = 256 / shCols;
    const off = r % 2 === 0 ? 0 : shW / 2;
    for (let c = -1; c <= shCols; c++) {
      const shade = 40 + Math.floor(rand() * 24);
      rfCtx.fillStyle = `rgb(${shade}, ${shade + 4}, ${shade + 16})`;
      rfCtx.beginPath();
      rfCtx.roundRect(c * shW + off + 1, r * shH, shW - 2, shH + 2, [0, 0, 7, 7]);
      rfCtx.fill();
      rfCtx.strokeStyle = 'rgba(12, 16, 24, 0.7)';
      rfCtx.lineWidth = 1.5;
      rfCtx.stroke();
      // Subtle frost rim along bottom edge
      if (rand() > 0.62) {
        rfCtx.fillStyle = 'rgba(188, 206, 232, 0.22)';
        rfCtx.fillRect(c * shW + off + 4, r * shH + shH - 3, shW - 8, 2);
      }
    }
  }
  const roofSlate = finalizeTexture(rfC, 2, 2, true);

  // 4. Dressed Victorian Alpine stone masonry (viaduct arches, Clock Tower, plinths)
  const [stC, stCtx] = makeCanvas(256, 256);
  const [stBC, stBCtx] = makeCanvas(256, 256);
  stCtx.fillStyle = '#332e2c';
  stCtx.fillRect(0, 0, 256, 256);
  stBCtx.fillStyle = '#202020';
  stBCtx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 8; r++) {
    const y = r * 32;
    let x = r % 2 === 0 ? 0 : -24;
    while (x < 256) {
      const w = 38 + Math.floor(rand() * 28);
      const base = 98 + Math.floor(rand() * 32);
      stCtx.fillStyle = `rgb(${base + 12}, ${base + 2}, ${base - 8})`;
      stCtx.beginPath();
      stCtx.roundRect(x + 2, y + 2, w - 4, 28, 3);
      stCtx.fill();
      stCtx.fillStyle = 'rgba(255, 236, 210, 0.1)';
      stCtx.fillRect(x + 3, y + 3, w - 6, 4);

      const bv = 155 + Math.floor(rand() * 65);
      stBCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      stBCtx.beginPath();
      stBCtx.roundRect(x + 2, y + 2, w - 4, 28, 3);
      stBCtx.fill();
      x += w;
    }
  }
  const stoneWall = finalizeTexture(stC, 2, 2, true);
  const stoneBump = finalizeTexture(stBC, 2, 2, false);

  // 5. Warm aged Victorian brick wall
  const [brC, brCtx] = makeCanvas(256, 256);
  brCtx.fillStyle = '#5c4b42';
  brCtx.fillRect(0, 0, 256, 256);
  for (let r = 0; r < 16; r++) {
    const y = r * 16;
    const off = r % 2 === 0 ? 0 : 16;
    for (let c = -1; c < 9; c++) {
      const v = rand();
      brCtx.fillStyle = v > 0.65 ? '#7c362c' : v > 0.3 ? '#6c2e26' : '#582722';
      brCtx.fillRect(c * 32 + off + 1, y + 1, 30, 14);
    }
  }
  const brickWall = finalizeTexture(brC, 2, 2, true);

  // 6. Warm wooden interior floorboards
  const [wdC, wdCtx] = makeCanvas(256, 256);
  wdCtx.fillStyle = '#4a2e20';
  wdCtx.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 8; i++) {
    const y = i * 32;
    wdCtx.fillStyle = i % 2 === 0 ? '#5c3926' : '#4a2d1e';
    wdCtx.fillRect(0, y + 1, 256, 30);
    wdCtx.strokeStyle = 'rgba(20,10,6,0.55)';
    wdCtx.beginPath();
    wdCtx.moveTo(0, y);
    wdCtx.lineTo(256, y);
    wdCtx.stroke();
    for (let g = 0; g < 6; g++) {
      wdCtx.fillStyle = 'rgba(255,215,170,0.06)';
      wdCtx.fillRect(0, y + 4 + g * 4, 256, 1.5);
    }
  }
  const woodFloor = finalizeTexture(wdC, 2, 2, true);

  // 7. Rich polished antique dark walnut (snow globe base & parlor table)
  const [walC, walCtx] = makeCanvas(512, 256);
  const walG = walCtx.createLinearGradient(0, 0, 0, 256);
  walG.addColorStop(0, '#44261c');
  walG.addColorStop(0.5, '#331a12');
  walG.addColorStop(1, '#24120c');
  walCtx.fillStyle = walG;
  walCtx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 72; i++) {
    const y = (i / 72) * 256;
    walCtx.strokeStyle = i % 3 === 0 ? 'rgba(98, 56, 36, 0.38)' : 'rgba(18, 9, 6, 0.42)';
    walCtx.lineWidth = 1.5 + (i % 3);
    walCtx.beginPath();
    walCtx.moveTo(0, y);
    walCtx.bezierCurveTo(170, y + Math.sin(i * 0.6) * 5, 340, y - Math.cos(i * 0.5) * 5, 512, y);
    walCtx.stroke();
  }
  const walnutDark = finalizeTexture(walC, 2, 1, true);

  // 8. Deep twilight frosted pond ice with crystalline veins
  const [iceC, iceCtx] = makeCanvas(256, 256);
  const ig = iceCtx.createRadialGradient(128, 128, 12, 128, 128, 148);
  ig.addColorStop(0, '#80a8d4');
  ig.addColorStop(0.55, '#4c73a4');
  ig.addColorStop(1, '#2b476e');
  iceCtx.fillStyle = ig;
  iceCtx.fillRect(0, 0, 256, 256);
  // Subtle frost rings & skate scratches
  iceCtx.strokeStyle = 'rgba(220, 236, 252, 0.28)';
  for (let i = 0; i < 18; i++) {
    iceCtx.lineWidth = 0.8 + rand() * 1.4;
    iceCtx.beginPath();
    const sx = rand() * 256;
    const sy = rand() * 256;
    iceCtx.arc(sx, sy, 12 + rand() * 34, rand() * Math.PI, rand() * Math.PI + 1.4);
    iceCtx.stroke();
  }
  // Soft warm gold sheen reflecting gazebo/square lanterns
  const wgIce = iceCtx.createRadialGradient(168, 72, 4, 168, 72, 85);
  wgIce.addColorStop(0, 'rgba(255, 206, 120, 0.34)');
  wgIce.addColorStop(1, 'rgba(255, 206, 120, 0)');
  iceCtx.fillStyle = wgIce;
  iceCtx.fillRect(0, 0, 256, 256);
  const pondIce = finalizeTexture(iceC, 1, 1, true);

  // 9. Richly glowing Victorian mullioned window (warm candlelit amber interior!)
  const [winC, winCtx] = makeCanvas(128, 192);
  const wg = winCtx.createLinearGradient(0, 0, 0, 192);
  wg.addColorStop(0, '#fff2be');
  wg.addColorStop(0.35, '#ffca6b');
  wg.addColorStop(0.75, '#e89032');
  wg.addColorStop(1, '#b5561c');
  winCtx.fillStyle = wg;
  winCtx.fillRect(0, 0, 128, 192);
  // Soft cozy curtain drape silhouettes on sides
  winCtx.fillStyle = 'rgba(92, 34, 18, 0.48)';
  winCtx.beginPath();
  winCtx.moveTo(0, 0);
  winCtx.lineTo(34, 0);
  winCtx.quadraticCurveTo(18, 95, 28, 192);
  winCtx.lineTo(0, 192);
  winCtx.fill();
  winCtx.beginPath();
  winCtx.moveTo(128, 0);
  winCtx.lineTo(94, 0);
  winCtx.quadraticCurveTo(110, 95, 100, 192);
  winCtx.lineTo(128, 192);
  winCtx.fill();
  // Dark wood frame & leaded mullions
  winCtx.fillStyle = '#2d1a14';
  winCtx.fillRect(0, 0, 128, 10);
  winCtx.fillRect(0, 182, 128, 10);
  winCtx.fillRect(0, 0, 10, 192);
  winCtx.fillRect(118, 0, 10, 192);
  winCtx.fillRect(61, 0, 6, 192);
  winCtx.fillRect(0, 62, 128, 6);
  winCtx.fillRect(0, 124, 128, 6);
  const windowLit = finalizeTexture(winC, 1, 1, true);

  // 10. Gothic arched glowing window (for Clock Tower, Station, Hearth)
  const [waC, waCtx] = makeCanvas(128, 192);
  waCtx.fillStyle = '#2a1b16';
  waCtx.fillRect(0, 0, 128, 192);
  waCtx.save();
  waCtx.beginPath();
  waCtx.moveTo(12, 184);
  waCtx.lineTo(12, 74);
  waCtx.arc(64, 74, 52, Math.PI, 0, false);
  waCtx.lineTo(116, 184);
  waCtx.closePath();
  waCtx.clip();
  const wag = waCtx.createRadialGradient(64, 108, 10, 64, 108, 92);
  wag.addColorStop(0, '#fff5cc');
  wag.addColorStop(0.55, '#f6b34e');
  wag.addColorStop(1, '#c46a22');
  waCtx.fillStyle = wag;
  waCtx.fillRect(0, 0, 128, 192);
  waCtx.fillStyle = '#2d1a14';
  waCtx.fillRect(61, 20, 6, 170);
  waCtx.fillRect(10, 82, 108, 6);
  waCtx.fillRect(10, 134, 108, 6);
  waCtx.restore();
  waCtx.strokeStyle = '#6c5138';
  waCtx.lineWidth = 5;
  waCtx.beginPath();
  waCtx.moveTo(12, 184);
  waCtx.lineTo(12, 74);
  waCtx.arc(64, 74, 52, Math.PI, 0, false);
  waCtx.lineTo(116, 184);
  waCtx.stroke();
  const windowArched = finalizeTexture(waC, 1, 1, true);

  // 11. Clock Tower glowing Roman numeral clock face
  const [clkC, clkCtx] = makeCanvas(256, 256);
  clkCtx.fillStyle = '#2a1f1a';
  clkCtx.fillRect(0, 0, 256, 256);
  const cg = clkCtx.createRadialGradient(128, 128, 8, 128, 128, 118);
  cg.addColorStop(0, '#fff6d6');
  cg.addColorStop(0.76, '#f2c872');
  cg.addColorStop(1, '#a9742c');
  clkCtx.beginPath();
  clkCtx.arc(128, 128, 114, 0, Math.PI * 2);
  clkCtx.fillStyle = cg;
  clkCtx.fill();
  clkCtx.lineWidth = 10;
  clkCtx.strokeStyle = '#5c4020';
  clkCtx.stroke();
  clkCtx.lineWidth = 3;
  clkCtx.strokeStyle = '#3b2816';
  clkCtx.beginPath();
  clkCtx.arc(128, 128, 98, 0, Math.PI * 2);
  clkCtx.stroke();
  clkCtx.fillStyle = '#211612';
  clkCtx.font = 'bold 24px Georgia, serif';
  clkCtx.textAlign = 'center';
  clkCtx.textBaseline = 'middle';
  const numerals = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
  numerals.forEach((n, idx) => {
    const a = (idx / 12) * Math.PI * 2 - Math.PI / 2;
    clkCtx.fillText(n, 128 + Math.cos(a) * 80, 128 + Math.sin(a) * 80);
  });
  clkCtx.strokeStyle = '#18100d';
  clkCtx.lineCap = 'round';
  clkCtx.lineWidth = 9;
  clkCtx.beginPath();
  clkCtx.moveTo(128, 128);
  clkCtx.lineTo(128 - 14, 74);
  clkCtx.stroke();
  clkCtx.lineWidth = 5;
  clkCtx.beginPath();
  clkCtx.moveTo(128, 128);
  clkCtx.lineTo(128 - 22, 46);
  clkCtx.stroke();
  clkCtx.fillStyle = '#4a3219';
  clkCtx.beginPath();
  clkCtx.arc(128, 128, 9, 0, Math.PI * 2);
  clkCtx.fill();
  const clockFace = finalizeTexture(clkC, 1, 1, true);

  // 12. Striped scalloped festive awnings (rich burgundy/cream & pine/cream)
  const makeAwning = (stripe: string) => {
    const [c, ctx] = makeCanvas(128, 128);
    ctx.fillStyle = '#f2e6d0';
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = stripe;
    for (let x = 0; x < 128; x += 32) {
      ctx.fillRect(x, 0, 16, 128);
    }
    // subtle fabric fold shading
    const sh = ctx.createLinearGradient(0, 0, 0, 128);
    sh.addColorStop(0, 'rgba(0,0,0,0.22)');
    sh.addColorStop(0.7, 'rgba(0,0,0,0)');
    sh.addColorStop(1, 'rgba(0,0,0,0.28)');
    ctx.fillStyle = sh;
    ctx.fillRect(0, 0, 128, 128);
    return finalizeTexture(c, 2, 1, true);
  };
  const awningRed = makeAwning('#821f2b');
  const awningGreen = makeAwning('#1a4a3c');

  // 13. Front snowflake medallion crest on snow globe base (rich gold relief!)
  const [medC, medCtx] = makeCanvas(256, 256);
  const mg = medCtx.createRadialGradient(128, 128, 8, 128, 128, 126);
  mg.addColorStop(0, '#5a1924');
  mg.addColorStop(0.72, '#3d111a');
  mg.addColorStop(0.82, '#e8c277');
  mg.addColorStop(0.92, '#a77631');
  mg.addColorStop(1, '#583b18');
  medCtx.fillStyle = mg;
  medCtx.fillRect(0, 0, 256, 256);
  medCtx.strokeStyle = '#f2d089';
  medCtx.lineWidth = 7;
  medCtx.beginPath();
  medCtx.arc(128, 128, 99, 0, Math.PI * 2);
  medCtx.stroke();
  medCtx.save();
  medCtx.translate(128, 128);
  medCtx.strokeStyle = '#ffe09b';
  medCtx.lineCap = 'round';
  for (let i = 0; i < 8; i++) {
    medCtx.save();
    medCtx.rotate((i * Math.PI) / 4);
    medCtx.lineWidth = 7.5;
    medCtx.beginPath();
    medCtx.moveTo(0, 0);
    medCtx.lineTo(0, -78);
    medCtx.stroke();
    medCtx.lineWidth = 4.5;
    medCtx.beginPath();
    medCtx.moveTo(0, -48);
    medCtx.lineTo(-18, -64);
    medCtx.moveTo(0, -48);
    medCtx.lineTo(18, -64);
    medCtx.moveTo(0, -26);
    medCtx.lineTo(-13, -38);
    medCtx.moveTo(0, -26);
    medCtx.lineTo(13, -38);
    medCtx.stroke();
    medCtx.fillStyle = '#fff0c4';
    medCtx.beginPath();
    medCtx.arc(0, -78, 4.5, 0, Math.PI * 2);
    medCtx.fill();
    medCtx.restore();
  }
  medCtx.restore();
  const medallion = finalizeTexture(medC, 1, 1, true);

  // 14. Woven Victorian burgundy Hearth rug
  const [rugC, rugCtx] = makeCanvas(256, 256);
  rugCtx.fillStyle = '#5a1622';
  rugCtx.fillRect(0, 0, 256, 256);
  rugCtx.strokeStyle = '#c99d5a';
  rugCtx.lineWidth = 10;
  rugCtx.strokeRect(18, 18, 220, 220);
  rugCtx.strokeStyle = '#e7d5b2';
  rugCtx.lineWidth = 3;
  rugCtx.strokeRect(32, 32, 192, 192);
  rugCtx.strokeStyle = '#183b32';
  rugCtx.lineWidth = 14;
  rugCtx.strokeRect(48, 48, 160, 160);
  rugCtx.fillStyle = '#792634';
  rugCtx.beginPath();
  rugCtx.ellipse(128, 128, 52, 42, 0, 0, Math.PI * 2);
  rugCtx.fill();
  const hearthRug = finalizeTexture(rugC, 1, 1, true);

  // 15. Illustrated paper map held in first-person hands
  const [mpC, mpCtx] = makeCanvas(256, 192);
  mpCtx.fillStyle = '#ecdcc0';
  mpCtx.fillRect(0, 0, 256, 192);
  mpCtx.strokeStyle = '#7c552d';
  mpCtx.lineWidth = 4;
  mpCtx.strokeRect(8, 8, 240, 176);
  mpCtx.strokeStyle = 'rgba(104,29,42,0.5)';
  mpCtx.lineWidth = 2;
  mpCtx.beginPath();
  mpCtx.arc(128, 98, 72, 0, Math.PI * 2);
  mpCtx.stroke();
  mpCtx.fillStyle = '#5e82ac';
  mpCtx.beginPath();
  mpCtx.ellipse(166, 134, 24, 15, 0, 0, Math.PI * 2);
  mpCtx.fill();
  mpCtx.fillStyle = '#b9a68b';
  mpCtx.beginPath();
  mpCtx.arc(128, 98, 22, 0, Math.PI * 2);
  mpCtx.fill();
  mpCtx.fillStyle = '#183b32';
  mpCtx.beginPath();
  mpCtx.arc(128, 98, 8, 0, Math.PI * 2);
  mpCtx.fill();
  mpCtx.strokeStyle = 'rgba(72,48,30,0.22)';
  mpCtx.beginPath();
  mpCtx.moveTo(128, 0);
  mpCtx.lineTo(128, 192);
  mpCtx.stroke();
  mpCtx.fillStyle = '#3b241c';
  mpCtx.font = 'italic bold 14px Georgia, serif';
  mpCtx.textAlign = 'center';
  mpCtx.fillText('EVERMORE', 128, 24);
  const paperMap = finalizeTexture(mpC, 1, 1, true);

  // 16. Soft warm amber halo glow / bokeh sprite
  const [glC, glCtx] = makeCanvas(128, 128);
  const gg = glCtx.createRadialGradient(64, 64, 2, 64, 64, 62);
  gg.addColorStop(0, 'rgba(255,248,220,1)');
  gg.addColorStop(0.18, 'rgba(255,212,126,0.88)');
  gg.addColorStop(0.5, 'rgba(242,158,64,0.34)');
  gg.addColorStop(1, 'rgba(242,158,64,0)');
  glCtx.fillStyle = gg;
  glCtx.fillRect(0, 0, 128, 128);
  const softGlow = finalizeTexture(glC, 1, 1, true);

  // 17. Crisp delicate snowflake sprite
  const [sfC, sfCtx] = makeCanvas(48, 48);
  const sfg = sfCtx.createRadialGradient(24, 24, 1, 24, 24, 22);
  sfg.addColorStop(0, 'rgba(255,255,255,1)');
  sfg.addColorStop(0.35, 'rgba(232,242,255,0.85)');
  sfg.addColorStop(1, 'rgba(220,234,252,0)');
  sfCtx.fillStyle = sfg;
  sfCtx.fillRect(0, 0, 48, 48);
  const snowflakeSprite = finalizeTexture(sfC, 1, 1, true);

  // 18. Soft radial contact shadow
  const [csC, csCtx] = makeCanvas(64, 64);
  const csg = csCtx.createRadialGradient(32, 32, 4, 32, 32, 31);
  csg.addColorStop(0, 'rgba(8,12,24,0.58)');
  csg.addColorStop(0.65, 'rgba(8,12,24,0.22)');
  csg.addColorStop(1, 'rgba(8,12,24,0)');
  csCtx.fillStyle = csg;
  csCtx.fillRect(0, 0, 64, 64);
  const contactShadow = finalizeTexture(csC, 1, 1, true);

  const all = [
    cobble, cobbleBump, snowBump, woodFloor, walnutDark, roofSlate, stoneWall,
    stoneBump, brickWall, pondIce, windowLit, windowArched, clockFace,
    awningRed, awningGreen, medallion, hearthRug, paperMap, softGlow,
    snowflakeSprite, contactShadow,
  ];

  return {
    cobble,
    cobbleBump,
    snowBump,
    woodFloor,
    walnutDark,
    roofSlate,
    stoneWall,
    stoneBump,
    brickWall,
    pondIce,
    windowLit,
    windowArched,
    clockFace,
    awningRed,
    awningGreen,
    medallion,
    hearthRug,
    paperMap,
    softGlow,
    snowflakeSprite,
    contactShadow,
    dispose: () => all.forEach((t) => t.dispose()),
  };
}
