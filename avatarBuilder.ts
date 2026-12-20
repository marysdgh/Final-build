import * as THREE from 'three';
import { AvatarAppearance, HeldItemType } from '../types';
import { TextureBundle } from '../textures';

export interface CharacterRig {
  root: THREE.Group;
  bodyGroup: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  headGroup: THREE.Group;
  heldSocket: THREE.Group;
  updateAppearance: (a: AvatarAppearance) => void;
  setHeldItem: (type: HeldItemType, color?: string) => void;
  animate: (time: number, speed: number, isSeated: boolean, isGrounded: boolean) => void;
}

export function createHeldItemMesh(type: HeldItemType, color = '#efe6d5', textures?: TextureBundle): THREE.Group {
  const g = new THREE.Group();
  if (!type) return g;

  if (type === 'hot_chocolate' || type === 'cinnamon_latte') {
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.068, 0.055, 0.14, 14),
      new THREE.MeshStandardMaterial({ color, roughness: 0.35 })
    );
    const band = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.062, 0.045, 14),
      new THREE.MeshStandardMaterial({ color: type === 'hot_chocolate' ? '#7a222f' : '#c99d5a', roughness: 0.55 })
    );
    band.position.y = -0.01;
    const foam = new THREE.Mesh(
      new THREE.SphereGeometry(0.062, 12, 8),
      new THREE.MeshStandardMaterial({ color: '#fbf7ef', roughness: 0.78 })
    );
    foam.scale.set(1, 0.48, 1);
    foam.position.y = 0.072;
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.036, 0.009, 8, 14, Math.PI),
      new THREE.MeshStandardMaterial({ color, roughness: 0.35 })
    );
    handle.rotation.z = -Math.PI / 2;
    handle.position.set(0.062, 0.0, 0);
    // tiny candy cane straw for hot chocolate
    if (type === 'hot_chocolate') {
      const cane = new THREE.Mesh(
        new THREE.CylinderGeometry(0.008, 0.008, 0.14, 8),
        new THREE.MeshStandardMaterial({ color: '#a82230', roughness: 0.25 })
      );
      cane.position.set(0.025, 0.1, 0);
      cane.rotation.z = -0.32;
      g.add(cane);
    }
    g.add(cup, band, foam, handle);
  } else if (type === 'yule_log' || type === 'gingerbread') {
    const plate = new THREE.Mesh(
      new THREE.CylinderGeometry(0.11, 0.095, 0.018, 16),
      new THREE.MeshStandardMaterial({ color: '#efe6d5', roughness: 0.28 })
    );
    const treat = new THREE.Mesh(
      type === 'yule_log' ? new THREE.CylinderGeometry(0.045, 0.045, 0.11, 10) : new THREE.BoxGeometry(0.09, 0.02, 0.09),
      new THREE.MeshStandardMaterial({ color: type === 'yule_log' ? '#583020' : '#a66230', roughness: 0.72 })
    );
    treat.position.y = type === 'yule_log' ? 0.055 : 0.02;
    if (type === 'yule_log') treat.rotation.z = Math.PI / 2;
    g.add(plate, treat);
  } else if (type === 'gift_box') {
    const box = new THREE.Mesh(
      new THREE.BoxGeometry(0.19, 0.16, 0.19),
      new THREE.MeshStandardMaterial({ color: color || '#681d2a', roughness: 0.65 })
    );
    const ribbonMat = new THREE.MeshStandardMaterial({ color: '#d4ad62', roughness: 0.35, metalness: 0.35 });
    const r1 = new THREE.Mesh(new THREE.BoxGeometry(0.20, 0.165, 0.035), ribbonMat);
    const r2 = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.165, 0.20), ribbonMat);
    const bow1 = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.01, 6, 12), ribbonMat);
    bow1.position.set(-0.028, 0.095, 0);
    bow1.rotation.y = 0.5;
    const bow2 = bow1.clone();
    bow2.position.x = 0.028;
    bow2.rotation.y = -0.5;
    g.add(box, r1, r2, bow1, bow2);
  } else if (type === 'letter') {
    const env = new THREE.Mesh(
      new THREE.BoxGeometry(0.22, 0.012, 0.15),
      new THREE.MeshStandardMaterial({ color: '#efe3cd', roughness: 0.85 })
    );
    const seal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.026, 0.026, 0.016, 12),
      new THREE.MeshStandardMaterial({ color: '#7e1e2b', roughness: 0.35 })
    );
    seal.position.y = 0.008;
    g.add(env, seal);
  } else if (type === 'map') {
    const mapMat = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      map: textures?.paperMap,
      roughness: 0.88,
      side: THREE.DoubleSide,
    });
    const leftLeaf = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.28), mapMat);
    leftLeaf.position.set(-0.115, 0, 0.01);
    leftLeaf.rotation.y = 0.18;
    const rightLeaf = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.28), mapMat);
    rightLeaf.position.set(0.115, 0, 0.01);
    rightLeaf.rotation.y = -0.18;
    g.add(leftLeaf, rightLeaf);
  }
  return g;
}

export function createCharacterRig(initial: AvatarAppearance, textures: TextureBundle): CharacterRig {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  // Soft contact shadow disc
  const shadow = new THREE.Mesh(
    new THREE.CircleGeometry(0.5, 20),
    new THREE.MeshBasicMaterial({ map: textures.contactShadow, transparent: true, opacity: 0.6, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.02;
  root.add(shadow);

  const skinMat = new THREE.MeshStandardMaterial({ color: initial.skinTone, roughness: 0.65 });
  const hairMat = new THREE.MeshStandardMaterial({ color: initial.hairColor, roughness: 0.72 });
  const coatMat = new THREE.MeshStandardMaterial({ color: initial.coatColor, roughness: 0.78 });
  const trimMat = new THREE.MeshStandardMaterial({ color: initial.trimColor, roughness: 0.92 });
  const scarfMat = new THREE.MeshStandardMaterial({ color: initial.scarfColor, roughness: 0.88 });
  const hatMat = new THREE.MeshStandardMaterial({ color: initial.hatColor, roughness: 0.82 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: initial.gloveColor, roughness: 0.75 });
  const bootMat = new THREE.MeshStandardMaterial({ color: initial.bootColor, roughness: 0.55 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: '#1b1412', roughness: 0.25 });

  // Legs
  const makeLeg = (side: number) => {
    const leg = new THREE.Group();
    leg.position.set(side * 0.13, 0.56, 0);
    const thigh = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.075, 0.42, 10), bootMat);
    thigh.position.y = -0.21;
    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.22), bootMat);
    boot.position.set(0, -0.48, -0.04);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.07, 10), trimMat);
    cuff.position.y = -0.37;
    leg.add(thigh, boot, cuff);
    leg.traverse((m) => { if (m instanceof THREE.Mesh) m.castShadow = true; });
    return leg;
  };
  const leftLeg = makeLeg(-1);
  const rightLeg = makeLeg(1);
  bodyGroup.add(leftLeg, rightLeg);

  // Coat torso + flared Victorian winter skirt hem
  const coatSkirt = new THREE.Mesh(new THREE.CylinderGeometry(0.21, 0.34, 0.56, 14), coatMat);
  coatSkirt.position.y = 0.74;
  coatSkirt.castShadow = true;
  const skirtTrim = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.042, 8, 20), trimMat);
  skirtTrim.rotation.x = Math.PI / 2;
  skirtTrim.position.y = 0.47;
  const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.22, 0.46, 14), coatMat);
  torso.position.y = 1.12;
  torso.castShadow = true;
  // Brass coat buttons
  const buttonMat = new THREE.MeshStandardMaterial({ color: '#c99d5a', metalness: 0.75, roughness: 0.28 });
  for (let i = 0; i < 3; i++) {
    const btn = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 8), buttonMat);
    btn.position.set(0, 1.18 - i * 0.11, -0.21);
    bodyGroup.add(btn);
  }
  const scarfRing = new THREE.Mesh(new THREE.TorusGeometry(0.165, 0.055, 8, 16), scarfMat);
  scarfRing.rotation.x = Math.PI / 2;
  scarfRing.position.y = 1.32;
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.32, 0.04), scarfMat);
  scarfTail.position.set(0.11, 1.14, -0.21);
  scarfTail.rotation.z = -0.18;
  bodyGroup.add(coatSkirt, skirtTrim, torso, scarfRing, scarfTail);

  // Arms
  const makeArm = (side: number) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.25, 1.24, 0);
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.06, 0.44, 10), coatMat);
    sleeve.position.y = -0.2;
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.07, 10), trimMat);
    cuff.position.y = -0.4;
    const mitten = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), gloveMat);
    mitten.position.y = -0.47;
    arm.add(sleeve, cuff, mitten);
    arm.traverse((m) => { if (m instanceof THREE.Mesh) m.castShadow = true; });
    return arm;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);
  const heldSocket = new THREE.Group();
  heldSocket.position.set(0, -0.46, -0.14);
  rightArm.add(heldSocket);
  bodyGroup.add(leftArm, rightArm);

  // Head + Hair + Hat
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.48, 0);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.175, 16, 14), skinMat);
  head.castShadow = true;
  const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.019, 8, 8), eyeMat);
  eyeL.position.set(-0.06, 0.02, -0.155);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.06;
  headGroup.add(head, eyeL, eyeR);

  // Hair variations
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.186, 14, 12, 0, Math.PI * 2, 0, Math.PI * 0.65), hairMat);
  hairCap.position.y = 0.015;
  const hairBack = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.21, 0.28, 12), hairMat);
  hairBack.position.set(0, -0.08, 0.05);
  headGroup.add(hairCap, hairBack);

  // Hat styles
  const hatBeret = new THREE.Group();
  const beretTop = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.16, 0.08, 14), hatMat);
  beretTop.position.set(0.02, 0.16, 0);
  beretTop.rotation.z = -0.14;
  const beretPom = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 8), trimMat);
  beretPom.position.set(0.03, 0.22, 0);
  hatBeret.add(beretTop, beretPom);

  const hatBeanie = new THREE.Group();
  const beanieDome = new THREE.Mesh(new THREE.SphereGeometry(0.185, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), hatMat);
  beanieDome.position.y = 0.09;
  const beanieRim = new THREE.Mesh(new THREE.TorusGeometry(0.172, 0.038, 8, 16), trimMat);
  beanieRim.rotation.x = Math.PI / 2;
  beanieRim.position.y = 0.09;
  const beaniePom = new THREE.Mesh(new THREE.SphereGeometry(0.052, 8, 8), trimMat);
  beaniePom.position.y = 0.29;
  hatBeanie.add(beanieDome, beanieRim, beaniePom);

  const hatEarmuffs = new THREE.Group();
  const earBand = new THREE.Mesh(new THREE.TorusGeometry(0.185, 0.02, 8, 18, Math.PI), hatMat);
  earBand.rotation.y = Math.PI / 2;
  const muffL = new THREE.Mesh(new THREE.SphereGeometry(0.068, 10, 10), trimMat);
  muffL.position.set(-0.185, 0.0, 0);
  const muffR = muffL.clone();
  muffR.position.x = 0.185;
  hatEarmuffs.add(earBand, muffL, muffR);

  headGroup.add(hatBeret, hatBeanie, hatEarmuffs);
  bodyGroup.add(headGroup);

  const updateAppearance = (a: AvatarAppearance) => {
    skinMat.color.set(a.skinTone);
    hairMat.color.set(a.hairColor);
    coatMat.color.set(a.coatColor);
    trimMat.color.set(a.trimColor);
    scarfMat.color.set(a.scarfColor);
    hatMat.color.set(a.hatColor);
    gloveMat.color.set(a.gloveColor);
    bootMat.color.set(a.bootColor);
    hairBack.visible = a.hairStyle !== 'short';
    hairBack.scale.y = a.hairStyle === 'long' || a.hairStyle === 'braids' ? 1.35 : a.hairStyle === 'wavy' ? 1.05 : 0.72;
    hatBeret.visible = a.hatStyle === 'beret';
    hatBeanie.visible = a.hatStyle === 'beanie';
    hatEarmuffs.visible = a.hatStyle === 'earmuffs';
  };
  updateAppearance(initial);

  let currentHeld: HeldItemType = null;
  const setHeldItem = (type: HeldItemType, color?: string) => {
    if (type === currentHeld && !color) return;
    currentHeld = type;
    while (heldSocket.children.length > 0) heldSocket.remove(heldSocket.children[0]);
    if (type) heldSocket.add(createHeldItemMesh(type, color, textures));
  };

  const animate = (time: number, speed: number, isSeated: boolean, isGrounded: boolean) => {
    if (isSeated) {
      bodyGroup.position.y = -0.34;
      leftLeg.rotation.x = Math.PI * 0.48;
      rightLeg.rotation.x = Math.PI * 0.48;
      leftArm.rotation.x = 0.25;
      rightArm.rotation.x = currentHeld ? 0.62 : 0.25;
      return;
    }
    bodyGroup.position.y = 0;
    if (!isGrounded) {
      leftLeg.rotation.x = -0.25;
      rightLeg.rotation.x = 0.35;
      leftArm.rotation.x = -0.35;
      rightArm.rotation.x = currentHeld ? 0.6 : -0.35;
      return;
    }
    if (speed > 0.2) {
      const cycle = time * (5.2 + speed * 0.9);
      const swing = Math.min(0.68, speed * 0.11);
      leftLeg.rotation.x = Math.sin(cycle) * swing;
      rightLeg.rotation.x = -Math.sin(cycle) * swing;
      leftArm.rotation.x = -Math.sin(cycle) * swing * 0.7;
      rightArm.rotation.x = currentHeld ? 0.78 + Math.sin(cycle) * 0.06 : Math.sin(cycle) * swing * 0.7;
      bodyGroup.position.y = Math.abs(Math.sin(cycle)) * 0.045;
    } else {
      leftLeg.rotation.x *= 0.85;
      rightLeg.rotation.x *= 0.85;
      leftArm.rotation.x = Math.sin(time * 1.8) * 0.04;
      rightArm.rotation.x = currentHeld ? 0.78 + Math.sin(time * 1.8) * 0.03 : -Math.sin(time * 1.8) * 0.04;
    }
  };

  return { root, bodyGroup, leftLeg, rightLeg, leftArm, rightArm, headGroup, heldSocket, updateAppearance, setHeldItem, animate };
}

export interface FirstPersonRig {
  root: THREE.Group;
  updateAppearance: (a: AvatarAppearance) => void;
  setHeldItem: (type: HeldItemType, color?: string) => void;
  triggerReach: () => void;
  setDrinking: (drinking: boolean) => void;
  animate: (time: number, dt: number, speed: number, isRunning: boolean, motionScale: number) => void;
}

export function createFirstPersonArms(initial: AvatarAppearance, textures: TextureBundle): FirstPersonRig {
  const root = new THREE.Group();
  const sleeveMat = new THREE.MeshStandardMaterial({ color: initial.coatColor, roughness: 0.78 });
  const cuffMat = new THREE.MeshStandardMaterial({ color: initial.trimColor, roughness: 0.92 });
  const gloveMat = new THREE.MeshStandardMaterial({ color: initial.gloveColor, roughness: 0.74 });

  const makeFpArm = (side: number) => {
    const arm = new THREE.Group();
    const sleeve = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.072, 0.42, 12), sleeveMat);
    sleeve.rotation.x = Math.PI / 2;
    sleeve.position.set(0, 0, 0.14);
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.065, 12), cuffMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.set(0, 0, -0.055);
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.058, 12, 10), gloveMat);
    hand.scale.set(0.95, 0.82, 1.18);
    hand.position.set(0, 0, -0.125);
    const thumb = new THREE.Mesh(new THREE.SphereGeometry(0.025, 8, 8), gloveMat);
    thumb.position.set(-side * 0.052, 0.025, -0.115);
    arm.add(sleeve, cuff, hand, thumb);
    return arm;
  };

  const leftArm = makeFpArm(-1);
  const rightArm = makeFpArm(1);
  const itemHolder = new THREE.Group();

  root.add(leftArm, rightArm, itemHolder);

  let currentItem: HeldItemType = null;
  let reachTimer = 0;
  let isDrinking = false;
  let drinkBlend = 0;

  const updateAppearance = (a: AvatarAppearance) => {
    sleeveMat.color.set(a.coatColor);
    cuffMat.color.set(a.trimColor);
    gloveMat.color.set(a.gloveColor);
  };

  const setHeldItem = (type: HeldItemType, color?: string) => {
    currentItem = type;
    while (itemHolder.children.length > 0) itemHolder.remove(itemHolder.children[0]);
    if (type) itemHolder.add(createHeldItemMesh(type, color, textures));
  };

  const animate = (time: number, dt: number, speed: number, isRunning: boolean, motionScale: number) => {
    if (reachTimer > 0) reachTimer = Math.max(0, reachTimer - dt * 2.8);
    const reachAmt = Math.sin(reachTimer * Math.PI);
    drinkBlend += ((isDrinking ? 1 : 0) - drinkBlend) * (1 - Math.exp(-9 * Math.min(dt, 0.05)));

    const swayAmp = (speed > 0.2 ? (isRunning ? 0.022 : 0.012) : 0.004) * motionScale;
    const freq = speed > 0.2 ? (isRunning ? 9.5 : 6.2) : 1.8;
    const swayX = Math.cos(time * freq * 0.5) * swayAmp;
    const swayY = Math.sin(time * freq) * swayAmp;

    if (currentItem === 'map') {
      leftArm.visible = true;
      rightArm.visible = true;
      leftArm.position.set(-0.24 + swayX * 0.4, -0.26 + swayY * 0.4, -0.34);
      leftArm.rotation.set(0.28, -0.35, 0.12);
      rightArm.position.set(0.24 + swayX * 0.4, -0.26 + swayY * 0.4, -0.34);
      rightArm.rotation.set(0.28, 0.35, -0.12);
      itemHolder.position.set(swayX * 0.4, -0.18 + swayY * 0.4, -0.45);
      itemHolder.rotation.set(-0.32, 0, 0);
    } else if (currentItem === 'hot_chocolate' || currentItem === 'cinnamon_latte' || currentItem === 'gift_box' || currentItem === 'letter' || currentItem === 'yule_log' || currentItem === 'gingerbread') {
      const liftY = drinkBlend * 0.18;
      const pullZ = drinkBlend * 0.14;
      const tiltX = drinkBlend * 0.55;
      leftArm.visible = currentItem === 'gift_box';
      rightArm.visible = true;
      if (currentItem === 'gift_box') {
        leftArm.position.set(-0.18 + swayX * 0.5, -0.28 + swayY * 0.5, -0.36);
        leftArm.rotation.set(0.18, -0.32, 0.1);
        rightArm.position.set(0.18 + swayX * 0.5, -0.28 + swayY * 0.5, -0.36);
        rightArm.rotation.set(0.18, 0.32, -0.1);
        itemHolder.position.set(swayX * 0.5, -0.24 + swayY * 0.5, -0.5);
        itemHolder.rotation.set(0.14, Math.sin(time * 0.7) * 0.06, 0);
      } else {
        rightArm.position.set(0.23 + swayX, -0.27 + swayY + liftY, -0.31 + pullZ - reachAmt * 0.18);
        rightArm.rotation.set(0.24 + tiltX * 0.35, 0.25, -0.1);
        itemHolder.position.set(0.13 + swayX, -0.18 + swayY + liftY, -0.43 + pullZ - reachAmt * 0.18);
        itemHolder.rotation.set(0.08 + tiltX, -0.3, 0);
      }
    } else {
      // Natural idle hands resting visibly in lower frame corners for embodied FPP presence
      leftArm.visible = true;
      rightArm.visible = true;
      leftArm.position.set(-0.3 + swayX * 0.7, -0.25 + swayY, -0.44);
      leftArm.rotation.set(0.24, -0.26, 0.12);
      rightArm.position.set(0.3 + swayX * 0.7, -0.25 + swayY + reachAmt * 0.14, -0.44 - reachAmt * 0.24);
      rightArm.rotation.set(0.24 + reachAmt * 0.2, 0.26, -0.12);
      itemHolder.position.set(0, -10, 0);
    }
  };

  return {
    root,
    updateAppearance,
    setHeldItem,
    triggerReach: () => { reachTimer = 1; },
    setDrinking: (d) => { isDrinking = d; },
    animate,
  };
}

export function createSantaNPC(): { group: THREE.Group; sack: THREE.Mesh; armL: THREE.Group; armR: THREE.Group } {
  const group = new THREE.Group();
  const suitMat = new THREE.MeshStandardMaterial({ color: '#8f1b24', roughness: 0.72 });
  const furMat = new THREE.MeshStandardMaterial({ color: '#f4efe6', roughness: 0.92 });
  const beltMat = new THREE.MeshStandardMaterial({ color: '#1c1514', roughness: 0.42 });
  const goldMat = new THREE.MeshStandardMaterial({ color: '#d6ae5b', metalness: 0.8, roughness: 0.25 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#f0c5a9', roughness: 0.62 });

  const legs = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.24, 0.56, 12), suitMat);
  legs.position.y = 0.42;
  const bootL = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 0.34), beltMat);
  bootL.position.set(-0.15, 0.11, -0.05);
  const bootR = bootL.clone();
  bootR.position.x = 0.15;

  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 14), suitMat);
  belly.scale.set(1.06, 1.15, 0.98);
  belly.position.y = 1.02;
  belly.castShadow = true;

  const hem = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.068, 8, 20), furMat);
  hem.rotation.x = Math.PI / 2;
  hem.position.y = 0.64;

  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.435, 0.435, 0.12, 18), beltMat);
  belt.position.y = 0.96;
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.15, 0.06), goldMat);
  buckle.position.set(0, 0.96, -0.43);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.22, 16, 14), skinMat);
  head.position.y = 1.62;
  const beard = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.38, 12), furMat);
  beard.rotation.x = Math.PI;
  beard.position.set(0, 1.44, -0.14);
  const mustache = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), furMat);
  mustache.scale.set(1.4, 0.55, 0.7);
  mustache.position.set(0, 1.54, -0.2);

  const capRim = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.055, 8, 16), furMat);
  capRim.rotation.x = Math.PI / 2;
  capRim.position.y = 1.76;
  const capCone = new THREE.Mesh(new THREE.ConeGeometry(0.21, 0.44, 12), suitMat);
  capCone.position.set(0, 1.98, 0.04);
  capCone.rotation.x = 0.25;
  const pom = new THREE.Mesh(new THREE.SphereGeometry(0.065, 10, 10), furMat);
  pom.position.set(0, 2.15, 0.14);

  const makeArm = (side: number) => {
    const a = new THREE.Group();
    a.position.set(side * 0.42, 1.32, 0);
    const s = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.095, 0.52, 10), suitMat);
    s.position.y = -0.24;
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.115, 0.09, 10), furMat);
    c.position.y = -0.46;
    const g = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 10), beltMat);
    g.position.y = -0.54;
    a.add(s, c, g);
    return a;
  };
  const armL = makeArm(-1);
  const armR = makeArm(1);

  const sack = new THREE.Mesh(
    new THREE.SphereGeometry(0.36, 14, 12),
    new THREE.MeshStandardMaterial({ color: '#7a5838', roughness: 0.92 })
  );
  sack.scale.set(0.95, 1.25, 0.85);
  sack.position.set(0.24, 1.26, 0.36);

  group.add(legs, bootL, bootR, belly, hem, belt, buckle, head, beard, mustache, capRim, capCone, pom, armL, armR, sack);
  return { group, sack, armL, armR };
}

export function createElfNPC(tunicColor = '#1d4c3e'): THREE.Group {
  const g = new THREE.Group();
  const tunicMat = new THREE.MeshStandardMaterial({ color: tunicColor, roughness: 0.78 });
  const redMat = new THREE.MeshStandardMaterial({ color: '#7c202e', roughness: 0.78 });
  const skinMat = new THREE.MeshStandardMaterial({ color: '#f2ccb2', roughness: 0.65 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.24, 0.56, 12), tunicMat);
  body.position.y = 0.5;
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.036, 6, 12), redMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.y = 0.78;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), skinMat);
  head.position.y = 0.96;
  const hat = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.34, 10), redMat);
  hat.position.set(0, 1.2, 0.02);
  hat.rotation.x = 0.16;
  const bell = new THREE.Mesh(
    new THREE.SphereGeometry(0.035, 8, 8),
    new THREE.MeshStandardMaterial({ color: '#e8c46a', metalness: 0.8, roughness: 0.25 })
  );
  bell.position.set(0, 1.36, 0.06);
  const footL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.2), redMat);
  footL.position.set(-0.09, 0.05, -0.02);
  const footR = footL.clone();
  footR.position.x = 0.09;
  g.add(body, collar, head, hat, bell, footL, footR);
  return g;
}
