import * as THREE from 'three';
import { CREW_DEFS, CrewId, ITEM_DEFS, ItemId } from '../data/gameData';
import { TextureLibrary } from './textures';

export function makeContactShadow(tex: TextureLibrary, radius = 0.85, opacity = 0.48): THREE.Mesh {
  const mat = new THREE.MeshBasicMaterial({
    map: tex.contactShadow,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(new THREE.CircleGeometry(radius, 18), mat);
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.015;
  return mesh;
}

export interface VanBuildResult {
  group: THREE.Group;
  hazardLeft: THREE.Mesh;
  hazardRight: THREE.Mesh;
  mossParts: THREE.Mesh[];
  photoMemento: THREE.Mesh;
  headlightLeft: THREE.Mesh;
  headlightRight: THREE.Mesh;
  wheels: THREE.Mesh[];
  tailgate: THREE.Group;
}

export function buildFamilyVan(tex: TextureLibrary, tailgateOpen = true): VanBuildResult {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.vanPaint,
    roughness: 0.72,
    metalness: 0.18,
  });
  const darkMetal = new THREE.MeshStandardMaterial({
    color: 0x262926,
    roughness: 0.45,
    metalness: 0.65,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: 0x243330,
    roughness: 0.14,
    metalness: 0.25,
    transparent: true,
    opacity: 0.52,
  });
  const interiorMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.vanCarpet,
    roughness: 0.92,
    metalness: 0.02,
  });
  const tireMat = new THREE.MeshStandardMaterial({
    color: 0x1c1d1c,
    roughness: 0.92,
    metalness: 0.05,
  });
  const rimMat = new THREE.MeshStandardMaterial({
    color: 0x8f948e,
    roughness: 0.32,
    metalness: 0.72,
  });
  const headlightMat = new THREE.MeshStandardMaterial({
    color: 0xfff0c2,
    emissive: 0xe6a84c,
    emissiveIntensity: 2.1,
    roughness: 0.2,
  });
  const hazardMat = new THREE.MeshStandardMaterial({
    color: 0xff9f2e,
    emissive: 0xff8014,
    emissiveIntensity: 1.5,
    roughness: 0.3,
  });

  // Contact shadow
  const shadow = makeContactShadow(tex, 2.85, 0.56);
  shadow.scale.set(0.85, 1.38, 1);
  g.add(shadow);

  // Chassis & Floor
  const floor = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.18, 4.3), darkMetal);
  floor.position.set(0, 0.5, 0);
  floor.castShadow = true;
  floor.receiveShadow = true;
  g.add(floor);

  const carpet = new THREE.Mesh(new THREE.BoxGeometry(1.84, 0.06, 4.0), interiorMat);
  carpet.position.set(0, 0.62, 0.02);
  carpet.receiveShadow = true;
  g.add(carpet);

  // Front hood & nose
  const hood = new THREE.Mesh(new THREE.BoxGeometry(1.96, 0.68, 0.92), bodyMat);
  hood.position.set(0, 0.92, -1.72);
  hood.castShadow = true;
  g.add(hood);

  // Front bumper + rear bumper
  const fBump = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.22, 0.24), darkMetal);
  fBump.position.set(0, 0.56, -2.22);
  g.add(fBump);
  const rBump = new THREE.Mesh(new THREE.BoxGeometry(2.04, 0.22, 0.24), darkMetal);
  rBump.position.set(0, 0.56, 2.2);
  g.add(rBump);

  // Lower side walls
  const leftLow = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.72, 3.45), bodyMat);
  leftLow.position.set(-0.92, 0.95, 0.42);
  leftLow.castShadow = true;
  g.add(leftLow);
  const rightLow = leftLow.clone();
  rightLow.position.x = 0.92;
  g.add(rightLow);

  // Pillars (4 per side)
  [-1.24, -0.15, 1.0, 2.04].forEach((z) => {
    const pL = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.78, 0.14), bodyMat);
    pL.position.set(-0.92, 1.68, z);
    g.add(pL);
    const pR = pL.clone();
    pR.position.x = 0.92;
    g.add(pR);
  });

  // Side windows
  const sideWinL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.62, 3.1), glassMat);
  sideWinL.position.set(-0.92, 1.68, 0.4);
  g.add(sideWinL);
  const sideWinR = sideWinL.clone();
  sideWinR.position.x = 0.92;
  g.add(sideWinR);

  // Windshield
  const wind = new THREE.Mesh(new THREE.BoxGeometry(1.78, 0.72, 0.06), glassMat);
  wind.position.set(0, 1.66, -1.28);
  wind.rotation.x = 0.18;
  g.add(wind);

  // Roof panel & roof rack
  const roof = new THREE.Mesh(new THREE.BoxGeometry(1.98, 0.16, 3.46), bodyMat);
  roof.position.set(0, 2.08, 0.4);
  roof.castShadow = true;
  g.add(roof);

  const rackMat = new THREE.MeshStandardMaterial({ color: 0x3b3833, roughness: 0.65, metalness: 0.55 });
  const rackRailL = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.08, 2.6), rackMat);
  rackRailL.position.set(-0.76, 2.26, 0.55);
  g.add(rackRailL);
  const rackRailR = rackRailL.clone();
  rackRailR.position.x = 0.76;
  g.add(rackRailR);
  [-0.5, 0.2, 0.9, 1.6].forEach((z) => {
    const bar = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.05, 0.07), rackMat);
    bar.position.set(0, 2.24, z);
    g.add(bar);
  });

  // Interior dashboard + steering wheel + cracked photo memento
  const dashMat = new THREE.MeshStandardMaterial({ color: 0x2b2926, roughness: 0.88 });
  const dash = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.36, 0.42), dashMat);
  dash.position.set(0, 1.15, -1.12);
  g.add(dash);

  const steering = new THREE.Mesh(new THREE.TorusGeometry(0.18, 0.028, 6, 12), darkMetal);
  steering.position.set(0.46, 1.32, -0.88);
  steering.rotation.x = 0.55;
  g.add(steering);

  const photoMemento = new THREE.Mesh(
    new THREE.PlaneGeometry(0.24, 0.24),
    new THREE.MeshBasicMaterial({ map: tex.photoMemento, side: THREE.DoubleSide }),
  );
  photoMemento.position.set(-0.18, 1.34, -0.92);
  photoMemento.rotation.y = 0.12;
  photoMemento.visible = false;
  g.add(photoMemento);

  // Seats (driver/front bench + mid bench with retro low-profile backrests)
  const seatMat = new THREE.MeshStandardMaterial({ color: 0x4d4339, roughness: 0.92 });
  [-0.48, 0.48].forEach((x) => {
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.16, 0.46), seatMat);
    base.position.set(x, 0.76, -0.45);
    g.add(base);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.42, 0.1), seatMat);
    back.position.set(x, 1.0, -0.22);
    g.add(back);
  });
  const midBench = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.18, 0.48), seatMat);
  midBench.position.set(0, 0.76, 0.55);
  g.add(midBench);
  const midBack = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.34, 0.1), seatMat);
  midBack.position.set(0, 0.98, 0.8);
  g.add(midBack);

  // Rear tailgate (hinged at top so it can swing up open!)
  const tailgate = new THREE.Group();
  tailgate.position.set(0, 2.02, 2.1);
  const gatePanel = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.7, 0.1), bodyMat);
  gatePanel.position.set(0, -1.04, 0);
  tailgate.add(gatePanel);
  const gateFrameTop = new THREE.Mesh(new THREE.BoxGeometry(1.86, 0.12, 0.1), bodyMat);
  gateFrameTop.position.set(0, -0.06, 0);
  tailgate.add(gateFrameTop);
  const gateWin = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.58, 0.04), glassMat);
  gateWin.position.set(0, -0.4, 0);
  tailgate.add(gateWin);
  tailgate.rotation.x = tailgateOpen ? -Math.PI * 0.44 : 0;
  g.add(tailgate);

  // Headlights & Hazards
  const headlightLeft = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.18, 0.06), headlightMat);
  headlightLeft.position.set(-0.68, 0.92, -2.19);
  g.add(headlightLeft);
  const headlightRight = headlightLeft.clone();
  headlightRight.position.x = 0.68;
  g.add(headlightRight);

  const hazardLeft = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.16, 0.08), hazardMat);
  hazardLeft.position.set(-0.76, 0.82, 2.15);
  g.add(hazardLeft);
  const hazardRight = hazardLeft.clone();
  hazardRight.position.x = 0.76;
  g.add(hazardRight);

  // Grille
  const grille = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.24, 0.06), darkMetal);
  grille.position.set(0, 0.9, -2.19);
  g.add(grille);

  // 4 Wheels
  const wheels: THREE.Mesh[] = [];
  const wheelGeo = new THREE.CylinderGeometry(0.4, 0.4, 0.26, 12);
  wheelGeo.rotateZ(Math.PI / 2);
  const rimGeo = new THREE.CylinderGeometry(0.2, 0.2, 0.28, 8);
  rimGeo.rotateZ(Math.PI / 2);
  [
    [-0.96, 0.4, -1.32],
    [0.96, 0.4, -1.32],
    [-0.96, 0.4, 1.24],
    [0.96, 0.4, 1.24],
  ].forEach(([wx, wy, wz]) => {
    const w = new THREE.Mesh(wheelGeo, tireMat);
    w.position.set(wx, wy, wz);
    w.castShadow = true;
    const rim = new THREE.Mesh(rimGeo, rimMat);
    w.add(rim);
    g.add(w);
    wheels.push(w);
  });

  // Progressive moss / fungal overgrowth patches
  const mossMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.mossHyphae,
    roughness: 0.95,
  });
  const mossParts: THREE.Mesh[] = [];
  const mossCoords: Array<[number, number, number, number, number, number]> = [
    [-0.86, 1.32, -1.5, 0.35, 0.14, 0.45],
    [0.72, 1.28, -1.85, 0.4, 0.12, 0.35],
    [-0.82, 2.08, -1.1, 0.38, 0.12, 0.5],
    [0.86, 1.35, 0.2, 0.28, 0.45, 0.45],
    [0.65, 1.36, -1.18, 0.26, 0.16, 0.18], // creeps onto windshield corner
    [-0.78, 1.98, 1.3, 0.42, 0.14, 0.55],
  ];
  mossCoords.forEach(([x, y, z, sx, sy, sz]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), mossMat);
    m.position.set(x, y, z);
    m.visible = false;
    g.add(m);
    mossParts.push(m);
  });

  return {
    group: g,
    hazardLeft,
    hazardRight,
    mossParts,
    photoMemento,
    headlightLeft,
    headlightRight,
    wheels,
    tailgate,
  };
}

/**
 * Stylized low-poly Indonesian character or village cat (Belang).
 * Supports Stage 2–3 fungal growth patches & seated pose.
 */
export function buildCrewModel(
  id: CrewId,
  tex: TextureLibrary,
  options: { seated?: boolean; sporeStage?: 0 | 1 | 2 | 3 } = {},
): THREE.Group {
  const def = CREW_DEFS[id];
  const g = new THREE.Group();
  const shadow = makeContactShadow(tex, def.isPet ? 0.34 : 0.48, 0.42);
  g.add(shadow);

  if (def.isPet) {
    // Village cat "Belang" (composite 8 parts)
    const furMat = new THREE.MeshStandardMaterial({ color: def.shirtColor, roughness: 0.92 });
    const stripeMat = new THREE.MeshStandardMaterial({ color: def.accentColor, roughness: 0.95 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.2, 0.42), furMat);
    body.position.y = 0.22;
    body.castShadow = true;
    g.add(body);
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.08, 0.14), stripeMat);
    stripe.position.set(0, 0.29, 0.04);
    g.add(stripe);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.2, 0.2), furMat);
    head.position.set(0, 0.34, 0.24);
    g.add(head);
    const earL = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.1, 4), stripeMat);
    earL.position.set(-0.07, 0.46, 0.25);
    g.add(earL);
    const earR = earL.clone();
    earR.position.x = 0.07;
    g.add(earR);
    const tail = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.06, 0.28), stripeMat);
    tail.position.set(0, 0.32, -0.26);
    tail.rotation.x = 0.65;
    g.add(tail);
    const eyeMat = new THREE.MeshBasicMaterial({ color: 0xe6d46c });
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.02), eyeMat);
    eyeL.position.set(-0.06, 0.35, 0.345);
    g.add(eyeL);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.06;
    g.add(eyeR);
    return g;
  }

  const skinMat = new THREE.MeshStandardMaterial({ color: 0xc29370, roughness: 0.8 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: def.shirtColor, roughness: 0.92 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: def.accentColor, roughness: 0.95 });
  const hairMat = new THREE.MeshStandardMaterial({ color: id === 'elder' ? 0x8f8e88 : 0x1d1b1a, roughness: 0.95 });

  const s = def.height / 1.65;
  const hipY = options.seated ? 0.42 : 0.68 * s;

  // Legs
  const legGeo = new THREE.BoxGeometry(0.18 * s, 0.62 * s, 0.18 * s);
  const legL = new THREE.Mesh(legGeo, pantsMat);
  const legR = new THREE.Mesh(legGeo, pantsMat);
  if (options.seated) {
    legL.rotation.x = -Math.PI / 2;
    legR.rotation.x = -Math.PI / 2;
    legL.position.set(-0.12 * s, 0.38, 0.22);
    legR.position.set(0.12 * s, 0.38, 0.22);
  } else {
    legL.position.set(-0.12 * s, 0.32 * s, 0);
    legR.position.set(0.12 * s, 0.32 * s, 0);
  }
  legL.castShadow = true;
  legR.castShadow = true;
  g.add(legL, legR);

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.46 * s, 0.56 * s, 0.26 * s), shirtMat);
  torso.position.set(0, hipY + 0.28 * s, 0);
  torso.castShadow = true;
  g.add(torso);

  // Arms
  const armGeo = new THREE.BoxGeometry(0.14 * s, 0.48 * s, 0.14 * s);
  const armL = new THREE.Mesh(armGeo, shirtMat);
  const armR = new THREE.Mesh(armGeo, shirtMat);
  armL.position.set(-0.31 * s, hipY + 0.24 * s, options.seated ? 0.1 : 0);
  armR.position.set(0.31 * s, hipY + 0.24 * s, options.seated ? 0.1 : 0);
  if (options.seated) {
    armL.rotation.x = -0.65;
    armR.rotation.x = -0.65;
  }
  g.add(armL, armR);

  // Head
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.34 * s, 0.34 * s, 0.32 * s), skinMat);
  head.position.set(0, hipY + 0.74 * s, 0);
  head.castShadow = true;
  g.add(head);

  // Eyes (simple readable dark pixel squares)
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x161412 });
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.055 * s, 0.055 * s, 0.02), eyeMat);
  eyeL.position.set(-0.08 * s, hipY + 0.76 * s, 0.165 * s);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.08 * s;
  g.add(eyeL, eyeR);

  // Hair / Peci (elder) / Scarf (mother)
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.36 * s, 0.14 * s, 0.34 * s), hairMat);
  hair.position.set(0, hipY + 0.9 * s, -0.01);
  g.add(hair);

  if (id === 'elder') {
    const peci = new THREE.Mesh(
      new THREE.BoxGeometry(0.34 * s, 0.14 * s, 0.33 * s),
      new THREE.MeshStandardMaterial({ color: 0x1a1918, roughness: 0.9 }),
    );
    peci.position.set(0, hipY + 0.96 * s, 0);
    g.add(peci);
  }
  if (id === 'mother') {
    const shawl = new THREE.Mesh(new THREE.BoxGeometry(0.5 * s, 0.14 * s, 0.3 * s), pantsMat);
    shawl.position.set(0, hipY + 0.52 * s, 0);
    g.add(shawl);
  }

  // Stage 2–3 fungal infection threads/patches!
  const stage = options.sporeStage ?? 0;
  if (stage >= 2) {
    const fungalMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: tex.sporeSac,
      emissive: 0x5c3663,
      emissiveIntensity: stage === 3 ? 0.8 : 0.3,
      roughness: 0.85,
    });
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(0.18 * s, 0.16 * s, 0.16 * s), fungalMat);
    p1.position.set(0.2 * s, hipY + 0.5 * s, 0.12 * s);
    g.add(p1);
    if (stage === 3) {
      const p2 = new THREE.Mesh(new THREE.BoxGeometry(0.22 * s, 0.22 * s, 0.18 * s), fungalMat);
      p2.position.set(-0.15 * s, hipY + 0.86 * s, 0.12 * s);
      g.add(p2);
    }
  }

  return g;
}

/**
 * Distinct composite low-poly item pickup mesh for each ItemId.
 */
export function buildItemModel(itemId: ItemId, tex: TextureLibrary): THREE.Group {
  const def = ITEM_DEFS[itemId];
  const g = new THREE.Group();
  const mainMat = new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.62, metalness: 0.18 });
  const accMat = new THREE.MeshStandardMaterial({ color: def.accent, roughness: 0.4, metalness: 0.35 });

  g.add(makeContactShadow(tex, def.large ? 0.42 : 0.26, 0.38));

  if (itemId === 'fuel') {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.44, 0.2), mainMat);
    body.position.y = 0.22;
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.06, 0.07), accMat);
    handle.position.set(0, 0.47, 0);
    const spout = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.12, 8), accMat);
    spout.position.set(0.09, 0.46, 0);
    g.add(body, handle, spout);
  } else if (itemId === 'water' || itemId === 'raw_water') {
    const jug = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.38, 10), mainMat);
    jug.position.y = 0.19;
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.09, 0.1, 8), accMat);
    neck.position.y = 0.41;
    g.add(jug, neck);
  } else if (itemId === 'tire') {
    const torus = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.09, 8, 14), mainMat);
    torus.position.y = 0.11;
    torus.rotation.x = Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.09, 8), accMat);
    rim.position.y = 0.11;
    g.add(torus, rim);
  } else if (itemId === 'tarp') {
    const roll = new THREE.Mesh(
      new THREE.CylinderGeometry(0.14, 0.14, 0.62, 10),
      new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex.tarp, roughness: 0.78 }),
    );
    roll.rotation.z = Math.PI / 2;
    roll.position.y = 0.14;
    const strap = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.31, 0.31), accMat);
    strap.position.y = 0.14;
    g.add(roll, strap);
  } else if (itemId === 'machete') {
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.09, 0.56), mainMat);
    blade.position.set(0, 0.1, 0.12);
    const grip = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.08, 0.2), accMat);
    grip.position.set(0, 0.1, -0.24);
    g.add(blade, grip);
  } else if (itemId === 'flashlight') {
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.3, 8), mainMat);
    body.rotation.x = Math.PI / 2;
    body.position.y = 0.09;
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.045, 0.08, 8), accMat);
    lens.rotation.x = Math.PI / 2;
    lens.position.set(0, 0.09, 0.17);
    g.add(body, lens);
  } else if (itemId === 'rope') {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.05, 8, 12), mainMat);
    coil.rotation.x = Math.PI / 2;
    coil.position.y = 0.06;
    const coil2 = coil.clone();
    coil2.position.y = 0.14;
    g.add(coil, coil2);
  } else {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.22, 0.26), mainMat);
    box.position.y = 0.11;
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.06, 0.12), accMat);
    stripe.position.y = 0.18;
    const top = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.05, 0.12), accMat);
    top.position.y = 0.24;
    g.add(box, stripe, top);
  }

  g.traverse((o) => {
    if ((o as THREE.Mesh).isMesh) {
      o.castShadow = true;
    }
  });
  return g;
}

/**
 * Blind fungal stalker creature (blooming head + tendrils + hunched torso).
 */
export function buildFungalCreature(tex: TextureLibrary): THREE.Group {
  const g = new THREE.Group();
  g.add(makeContactShadow(tex, 0.72, 0.6));

  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x3b3538, roughness: 0.9 });
  const bloomMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.sporeSac,
    emissive: 0x6e437a,
    emissiveIntensity: 0.55,
    roughness: 0.72,
  });

  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.85, 0.18), bodyMat);
  legL.position.set(-0.18, 0.42, 0);
  const legR = legL.clone();
  legR.position.x = 0.18;
  g.add(legL, legR);

  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.72, 0.34), bodyMat);
  torso.position.set(0, 1.15, 0.06);
  torso.rotation.x = 0.22;
  g.add(torso);

  const armL = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.9, 0.13), bodyMat);
  armL.position.set(-0.36, 0.98, 0.18);
  armL.rotation.x = -0.35;
  const armR = armL.clone();
  armR.position.x = 0.36;
  g.add(armL, armR);

  // Blooming cordyceps petals crown
  const headCore = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), bloomMat);
  headCore.position.set(0, 1.68, 0.16);
  g.add(headCore);
  for (let i = 0; i < 4; i++) {
    const petal = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.34, 0.09), bloomMat);
    const ang = (i / 4) * Math.PI * 2;
    petal.position.set(Math.cos(ang) * 0.24, 1.82, 0.16 + Math.sin(ang) * 0.2);
    petal.rotation.z = Math.cos(ang) * 0.55;
    petal.rotation.x = Math.sin(ang) * 0.55;
    g.add(petal);
  }
  return g;
}

/**
 * Active pulsing spore sac cluster (amber-violet glow).
 */
export function buildSporeSacCluster(tex: TextureLibrary): THREE.Group {
  const g = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.sporeSac,
    emissive: 0x99614a,
    emissiveIntensity: 0.72,
    roughness: 0.65,
  });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 0.16, 8), new THREE.MeshStandardMaterial({ map: tex.mossHyphae, roughness: 0.95 }));
  base.position.y = 0.08;
  g.add(base);

  const offsets: Array<[number, number, number, number]> = [
    [0, 0.38, 0, 0.34],
    [-0.26, 0.24, 0.14, 0.2],
    [0.24, 0.26, -0.14, 0.22],
  ];
  offsets.forEach(([x, y, z, r]) => {
    const bulb = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mat);
    bulb.position.set(x, y, z);
    g.add(bulb);
  });
  return g;
}

/**
 * Composite tropical Indonesian tree (trunk + layered drooping canopy).
 */
export function buildTropicalTree(tex: TextureLibrary, scale = 1): THREE.Group {
  const g = new THREE.Group();
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex.wood, roughness: 0.92 });
  const leafMat = new THREE.MeshStandardMaterial({ color: 0xffffff, map: tex.foliage, roughness: 0.85 });

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 4.4, 7), trunkMat);
  trunk.position.y = 2.2;
  trunk.rotation.z = 0.04;
  g.add(trunk);

  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    const frond = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.12, 2.3), leafMat);
    frond.position.set(Math.cos(ang) * 0.85, 4.3 + (i % 2) * 0.2, Math.sin(ang) * 0.85);
    frond.rotation.y = -ang + Math.PI / 2;
    frond.rotation.x = 0.35;
    g.add(frond);
  }
  const crown = new THREE.Mesh(new THREE.DodecahedronGeometry(0.85, 0), leafMat);
  crown.position.y = 4.6;
  g.add(crown);

  g.scale.setScalar(scale);
  return g;
}
