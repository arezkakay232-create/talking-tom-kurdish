import * as THREE from 'three';
import {
  FoodId,
  HitZone,
  KURDISH_OUTFITS,
  KurdishOutfitId,
  TomAction,
} from '../types/game';
import {
  createCatEyeTexture,
  createCatFurTextures,
  createContactShadowTexture,
  createJamanaTexture,
  createPishtenTexture,
} from './proceduralTextures';

export interface TomUpdateContext {
  dt: number;
  elapsed: number;
  action: TomAction;
  actionTimer: number;
  speechLevel: number;
  micLevel: number;
  activeFood: FoodId;
}

export interface TalkingTomRig {
  root: THREE.Group;
  hitTargets: THREE.Object3D[];
  setOutfit: (outfitId: KurdishOutfitId, withJamana: boolean) => void;
  update: (ctx: TomUpdateContext) => void;
  dispose: () => void;
}

function tagHitZone(obj: THREE.Object3D, zone: HitZone, targets: THREE.Object3D[]) {
  obj.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.userData.hitZone = zone;
      targets.push(child);
    }
  });
}

export function buildTalkingTom(maxAniso: number, isSoftwareGl: boolean): TalkingTomRig {
  const root = new THREE.Group();
  root.position.set(0, 0.04, 0.35);
  const hitTargets: THREE.Object3D[] = [];
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // --- Textures & Core Materials ---
  const { map: furMap, bump: furBump } = createCatFurTextures(maxAniso);
  track(furMap);
  track(furBump);

  const furMat = track(
    new THREE.MeshStandardMaterial({
      map: furMap,
      bumpMap: furBump,
      bumpScale: 0.015,
      roughness: 0.78,
      metalness: 0.02,
    }),
  );

  const creamFurMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf3f0ea,
      bumpMap: furBump,
      bumpScale: 0.008,
      roughness: 0.76,
      metalness: 0.01,
    }),
  );

  const pinkMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf48fb1,
      roughness: 0.42,
      metalness: 0.05,
    }),
  );

  const noseMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xec6f94,
      roughness: 0.25,
      clearcoat: 0.85,
      clearcoatRoughness: 0.15,
    }),
  );

  const eyeTex = track(createCatEyeTexture(maxAniso));
  const eyeMat = track(
    new THREE.MeshPhysicalMaterial({
      map: eyeTex,
      roughness: 0.08,
      metalness: 0.0,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
    }),
  );

  const eyelidMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x7e838c,
      roughness: 0.75,
    }),
  );

  const browMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x3f434a,
      roughness: 0.8,
    }),
  );

  const mouthInteriorMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x4c101b,
      roughness: 0.6,
    }),
  );

  const toothMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.2,
    }),
  );

  const whiskerMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfafaf9,
      roughness: 0.3,
    }),
  );

  // Dynamic Outfit Materials
  const choghaMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x205b46,
      roughness: 0.84,
      metalness: 0.04,
    }),
  );

  const trimMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xeab308,
      roughness: 0.35,
      metalness: 0.55,
    }),
  );

  const sashMat = track(
    new THREE.MeshStandardMaterial({
      map: track(createPishtenTexture(maxAniso, 0xb91c1c, 0xeab308)),
      roughness: 0.78,
    }),
  );

  const shirtWhiteMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.72,
    }),
  );

  const klashMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.88,
    }),
  );

  const klashSoleMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.9,
    }),
  );

  const jamanaTex = track(createJamanaTexture(maxAniso));
  const jamanaMat = track(
    new THREE.MeshStandardMaterial({
      map: jamanaTex,
      roughness: 0.82,
    }),
  );

  // --- Contact Shadow on Rug ---
  const contactShadowTex = track(createContactShadowTexture());
  const contactShadow = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.7, 1.7)),
    track(
      new THREE.MeshBasicMaterial({
        map: contactShadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.65,
      }),
    ),
  );
  contactShadow.rotation.x = -Math.PI / 2;
  contactShadow.position.y = 0.008;
  root.add(contactShadow);

  // --- Body Pivot (for jumps, breathing, dancing, sleeping) ---
  const bodyRoot = new THREE.Group();
  root.add(bodyRoot);

  // --- Legs & Kurdish Shalwar + Klash Shoes ---
  const buildLeg = (side: -1 | 1, zone: HitZone) => {
    const legGroup = new THREE.Group();
    legGroup.position.set(side * 0.23, 0.72, 0);

    // Voluminous Kurdish Shalwar trouser leg
    const shalwarGeo = track(new THREE.CylinderGeometry(0.19, 0.13, 0.56, 18));
    const shalwar = new THREE.Mesh(shalwarGeo, choghaMat);
    shalwar.position.y = -0.26;
    shalwar.scale.set(1.12, 1, 1.15);
    shalwar.castShadow = true;
    legGroup.add(shalwar);

    // Ankle cuff
    const cuff = new THREE.Mesh(track(new THREE.TorusGeometry(0.115, 0.025, 10, 18)), trimMat);
    cuff.rotation.x = Math.PI / 2;
    cuff.position.y = -0.53;
    legGroup.add(cuff);

    // Foot / Traditional Kurdish Klash shoe
    const footGroup = new THREE.Group();
    footGroup.position.set(0, -0.62, 0.06);

    const shoeBody = new THREE.Mesh(track(new THREE.SphereGeometry(0.145, 18, 14)), klashMat);
    shoeBody.scale.set(0.95, 0.68, 1.48);
    shoeBody.castShadow = true;
    footGroup.add(shoeBody);

    const sole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.13, 0.13, 0.035, 18)), klashSoleMat);
    sole.scale.set(0.98, 1, 1.5);
    sole.position.y = -0.075;
    footGroup.add(sole);

    legGroup.add(footGroup);
    tagHitZone(legGroup, zone, hitTargets);
    return legGroup;
  };

  const legL = buildLeg(-1, 'leftFoot');
  const legR = buildLeg(1, 'rightFoot');
  bodyRoot.add(legL, legR);

  // --- Torso (Chogha Kurdish Jacket + Pishtên Sash + Shirt) ---
  const torsoGroup = new THREE.Group();
  torsoGroup.position.set(0, 0.72, 0);
  bodyRoot.add(torsoGroup);

  // Pelvis / Waist base
  const pelvis = new THREE.Mesh(track(new THREE.SphereGeometry(0.36, 24, 18)), choghaMat);
  pelvis.scale.set(1.05, 0.85, 0.92);
  pelvis.position.y = 0.08;
  pelvis.castShadow = true;
  torsoGroup.add(pelvis);

  // Chogha Jacket body
  const choghaPts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.39, 0.02),
    new THREE.Vector2(0.34, 0.28),
    new THREE.Vector2(0.41, 0.56),
    new THREE.Vector2(0.36, 0.76),
    new THREE.Vector2(0.18, 0.84),
    new THREE.Vector2(0.0, 0.84),
  ];
  const choghaGeo = track(new THREE.LatheGeometry(choghaPts, 28));
  const choghaMesh = new THREE.Mesh(choghaGeo, choghaMat);
  choghaMesh.scale.set(1.08, 1.0, 0.88);
  choghaMesh.position.y = 0.05;
  choghaMesh.castShadow = true;
  choghaMesh.receiveShadow = true;
  torsoGroup.add(choghaMesh);

  // White inner Kurdish shirt chest V-insert
  const chestV = new THREE.Mesh(track(new THREE.ConeGeometry(0.17, 0.42, 16)), shirtWhiteMat);
  chestV.rotation.x = Math.PI;
  chestV.scale.set(1, 1, 0.45);
  chestV.position.set(0, 0.68, 0.28);
  torsoGroup.add(chestV);

  // Gold embroidered jacket lapels & decorative buttons
  [-1, 1].forEach((side) => {
    const lapel = new THREE.Mesh(track(new THREE.BoxGeometry(0.045, 0.45, 0.05)), trimMat);
    lapel.position.set(side * 0.1, 0.65, 0.31);
    lapel.rotation.z = side * -0.26;
    torsoGroup.add(lapel);
  });
  [0.44, 0.56].forEach((by) => {
    const btn = new THREE.Mesh(track(new THREE.SphereGeometry(0.025, 10, 10)), trimMat);
    btn.position.set(0, by, 0.365);
    torsoGroup.add(btn);
  });

  // Pishtên (Traditional Ornate Wrapped Kurdish Sash)
  const sashGroup = new THREE.Group();
  sashGroup.position.set(0, 0.26, 0);
  const sashMain = new THREE.Mesh(track(new THREE.CylinderGeometry(0.385, 0.395, 0.24, 28)), sashMat);
  sashMain.scale.set(1.09, 1, 0.91);
  sashMain.castShadow = true;
  sashGroup.add(sashMain);

  // Wrapped sash folds & knot
  const sashRing = new THREE.Mesh(track(new THREE.TorusGeometry(0.38, 0.045, 10, 28)), sashMat);
  sashRing.rotation.x = Math.PI / 2;
  sashRing.scale.set(1.08, 0.9, 1);
  sashRing.position.y = 0.04;
  sashGroup.add(sashRing);

  const sashKnot = new THREE.Mesh(track(new THREE.SphereGeometry(0.09, 14, 12)), sashMat);
  sashKnot.position.set(-0.26, -0.02, 0.31);
  sashGroup.add(sashKnot);
  torsoGroup.add(sashGroup);

  tagHitZone(torsoGroup, 'belly', hitTargets);

  // --- Arms with Traditional Faqiyana Flowing Sleeves & Cat Paws ---
  const buildArm = (side: -1 | 1) => {
    const armPivot = new THREE.Group();
    armPivot.position.set(side * 0.43, 0.74, 0.02);

    // Upper sleeve
    const upperSleeve = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.13, 0.36, 16)), choghaMat);
    upperSleeve.position.set(side * 0.05, -0.16, 0);
    upperSleeve.rotation.z = side * 0.18;
    upperSleeve.castShadow = true;
    armPivot.add(upperSleeve);

    // Forearm + Faqiyana white tapered flowing drape
    const forearmPivot = new THREE.Group();
    forearmPivot.position.set(side * 0.1, -0.34, 0.04);
    armPivot.add(forearmPivot);

    const faqiyana = new THREE.Mesh(track(new THREE.ConeGeometry(0.145, 0.36, 16)), shirtWhiteMat);
    faqiyana.position.set(side * 0.02, -0.14, 0.03);
    faqiyana.rotation.z = side * 0.08;
    faqiyana.castShadow = true;
    forearmPivot.add(faqiyana);

    // Cute furry Cat Paw + pink paw pad
    const paw = new THREE.Mesh(track(new THREE.SphereGeometry(0.1, 16, 14)), creamFurMat);
    paw.scale.set(0.95, 1.05, 1.12);
    paw.position.set(side * 0.02, -0.28, 0.05);
    paw.castShadow = true;
    forearmPivot.add(paw);

    const pad = new THREE.Mesh(track(new THREE.SphereGeometry(0.045, 12, 10)), pinkMat);
    pad.position.set(side * 0.02, -0.3, 0.13);
    pad.scale.set(1, 0.85, 0.4);
    forearmPivot.add(pad);

    tagHitZone(armPivot, 'belly', hitTargets);
    return { armPivot, forearmPivot };
  };

  const armL = buildArm(-1);
  const armR = buildArm(1);
  torsoGroup.add(armL.armPivot, armR.armPivot);

  // --- Articulated Multi-Segment Tabby Tail ---
  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.12, -0.32);
  const tailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 0),
    new THREE.Vector3(0.08, 0.05, -0.32),
    new THREE.Vector3(0.24, 0.25, -0.52),
    new THREE.Vector3(0.32, 0.56, -0.46),
    new THREE.Vector3(0.26, 0.78, -0.34),
  ]);
  const tailGeo = track(new THREE.TubeGeometry(tailCurve, 28, 0.075, 12, false));
  const tailMesh = new THREE.Mesh(tailGeo, furMat);
  tailMesh.castShadow = true;
  tailPivot.add(tailMesh);

  const tailTip = new THREE.Mesh(track(new THREE.SphereGeometry(0.078, 14, 12)), creamFurMat);
  tailTip.position.set(0.26, 0.78, -0.34);
  tailPivot.add(tailTip);
  tagHitZone(tailPivot, 'tail', hitTargets);
  torsoGroup.add(tailPivot);

  // --- Neck & Sculpted Expressive Cat Head ---
  const headPivot = new THREE.Group();
  headPivot.position.set(0, 0.9, 0.03);
  torsoGroup.add(headPivot);

  const neck = new THREE.Mesh(track(new THREE.CylinderGeometry(0.18, 0.22, 0.16, 18)), furMat);
  neck.position.y = -0.02;
  headPivot.add(neck);

  // Main cranium
  const headSphere = new THREE.Mesh(track(new THREE.SphereGeometry(0.46, 36, 28)), furMat);
  headSphere.scale.set(1.12, 0.98, 1.02);
  headSphere.position.y = 0.38;
  headSphere.castShadow = true;
  headPivot.add(headSphere);

  // Fluffy cat cheeks (left & right)
  [-1, 1].forEach((side) => {
    const cheek = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 20, 16)), furMat);
    cheek.scale.set(1.15, 0.88, 0.95);
    cheek.position.set(side * 0.32, 0.25, 0.22);
    cheek.castShadow = true;
    headPivot.add(cheek);
  });

  // Cream muzzle pads (cute cat ":3" snout puffs)
  [-1, 1].forEach((side) => {
    const muzzlePuff = new THREE.Mesh(track(new THREE.SphereGeometry(0.145, 20, 16)), creamFurMat);
    muzzlePuff.scale.set(1.1, 0.92, 1.08);
    muzzlePuff.position.set(side * 0.11, 0.24, 0.42);
    headPivot.add(muzzlePuff);
  });

  // Cute glossy pink cat nose
  const nose = new THREE.Mesh(track(new THREE.SphereGeometry(0.068, 18, 14)), noseMat);
  nose.scale.set(1.2, 0.85, 0.95);
  nose.position.set(0, 0.31, 0.53);
  headPivot.add(nose);

  // 6 Whiskers (3 per side)
  [-1, 1].forEach((side) => {
    [-0.04, 0.0, 0.045].forEach((dy, idx) => {
      const whisker = new THREE.Mesh(track(new THREE.CylinderGeometry(0.005, 0.002, 0.36, 6)), whiskerMat);
      whisker.rotation.z = Math.PI / 2 - side * (0.14 - idx * 0.12);
      whisker.rotation.y = side * 0.25;
      whisker.position.set(side * 0.33, 0.24 + dy, 0.41);
      headPivot.add(whisker);
    });
  });

  // Expressive Eyes + Blinking Eyelids + Eyebrows
  const buildEye = (side: -1 | 1) => {
    const eyeGroup = new THREE.Group();
    eyeGroup.position.set(side * 0.185, 0.43, 0.39);
    eyeGroup.rotation.y = side * 0.18;

    const eyeball = new THREE.Mesh(track(new THREE.SphereGeometry(0.118, 24, 20)), eyeMat);
    eyeball.rotation.y = -Math.PI / 2;
    eyeGroup.add(eyeball);

    const upperLid = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.125, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.52)),
      eyelidMat,
    );
    upperLid.rotation.x = -Math.PI * 0.42;
    eyeGroup.add(upperLid);

    const lowerLid = new THREE.Mesh(
      track(new THREE.SphereGeometry(0.124, 20, 14, 0, Math.PI * 2, Math.PI * 0.48, Math.PI * 0.52)),
      eyelidMat,
    );
    lowerLid.rotation.x = Math.PI * 0.42;
    eyeGroup.add(lowerLid);

    const brow = new THREE.Mesh(track(new THREE.CapsuleGeometry(0.022, 0.12, 6, 10)), browMat);
    brow.rotation.z = Math.PI / 2 + side * -0.1;
    brow.position.set(0, 0.155, 0.04);
    eyeGroup.add(brow);

    headPivot.add(eyeGroup);
    return { eyeGroup, eyeball, upperLid, lowerLid, brow };
  };

  const eyeL = buildEye(-1);
  const eyeR = buildEye(1);

  // Articulated Lower Jaw + Mouth Interior + Tongue + Teeth (for Lip-Sync!)
  const mouthSocket = new THREE.Mesh(track(new THREE.SphereGeometry(0.125, 16, 12)), mouthInteriorMat);
  mouthSocket.scale.set(1.25, 0.65, 0.6);
  mouthSocket.position.set(0, 0.16, 0.38);
  headPivot.add(mouthSocket);

  const jawPivot = new THREE.Group();
  jawPivot.position.set(0, 0.17, 0.34);
  headPivot.add(jawPivot);

  const lowerChin = new THREE.Mesh(track(new THREE.SphereGeometry(0.125, 18, 14)), creamFurMat);
  lowerChin.scale.set(1.18, 0.72, 1.05);
  lowerChin.position.set(0, -0.05, 0.09);
  jawPivot.add(lowerChin);

  const tongue = new THREE.Mesh(track(new THREE.SphereGeometry(0.078, 14, 10)), pinkMat);
  tongue.scale.set(1.05, 0.35, 1.25);
  tongue.position.set(0, -0.005, 0.1);
  jawPivot.add(tongue);

  [-1, 1].forEach((side) => {
    const fang = new THREE.Mesh(track(new THREE.ConeGeometry(0.014, 0.032, 8)), toothMat);
    fang.rotation.x = Math.PI;
    fang.position.set(side * 0.055, 0.19, 0.45);
    headPivot.add(fang);
  });

  // Sculpted Cat Ears
  const buildEar = (side: -1 | 1) => {
    const earPivot = new THREE.Group();
    earPivot.position.set(side * 0.34, 0.72, 0.02);
    earPivot.rotation.z = side * -0.28;

    const outerEar = new THREE.Mesh(track(new THREE.ConeGeometry(0.18, 0.38, 18)), furMat);
    outerEar.scale.set(1.0, 1.0, 0.65);
    outerEar.position.y = 0.16;
    outerEar.castShadow = true;
    earPivot.add(outerEar);

    const innerEar = new THREE.Mesh(track(new THREE.ConeGeometry(0.11, 0.25, 14)), pinkMat);
    innerEar.scale.set(1.0, 1.0, 0.45);
    innerEar.position.set(0, 0.14, 0.055);
    earPivot.add(innerEar);

    tagHitZone(earPivot, 'ears', hitTargets);
    headPivot.add(earPivot);
    return earPivot;
  };

  const earL = buildEar(-1);
  const earR = buildEar(1);

  // Cute Bubble Foam Cap on Tom's head while Showering!
  const foamGroup = new THREE.Group();
  foamGroup.visible = false;
  foamGroup.position.set(0, 0.84, 0.04);
  const foamMat = track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 }));
  const foamOffsets = [
    [0, 0, 0, 0.22],
    [-0.14, -0.05, 0.06, 0.15],
    [0.14, -0.04, 0.06, 0.16],
    [0, -0.03, 0.14, 0.14],
    [0, -0.04, -0.14, 0.14],
  ];
  foamOffsets.forEach(([fx, fy, fz, fr]) => {
    const puff = new THREE.Mesh(track(new THREE.SphereGeometry(fr, 14, 12)), foamMat);
    puff.position.set(fx, fy, fz);
    foamGroup.add(puff);
  });
  headPivot.add(foamGroup);

  // --- Traditional Kurdish Jamana Headdress (جامانە) ---
  const jamanaGroup = new THREE.Group();
  jamanaGroup.position.set(0, 0.65, -0.02);
  const jamanaWrap = new THREE.Mesh(track(new THREE.TorusGeometry(0.37, 0.095, 12, 28)), jamanaMat);
  jamanaWrap.rotation.x = Math.PI / 2 - 0.12;
  jamanaWrap.scale.set(1.12, 1.04, 0.9);
  jamanaGroup.add(jamanaWrap);

  const jamanaCap = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.38, 22, 14, 0, Math.PI * 2, 0, Math.PI * 0.44)),
    jamanaMat,
  );
  jamanaCap.scale.set(1.06, 0.65, 1.02);
  jamanaCap.position.y = -0.02;
  jamanaGroup.add(jamanaCap);

  const jamanaTail = new THREE.Mesh(track(new THREE.BoxGeometry(0.12, 0.34, 0.05)), jamanaMat);
  jamanaTail.position.set(-0.36, -0.18, -0.15);
  jamanaTail.rotation.z = 0.28;
  jamanaGroup.add(jamanaTail);
  headPivot.add(jamanaGroup);

  tagHitZone(headSphere, 'head', hitTargets);
  tagHitZone(nose, 'head', hitTargets);

  // --- Interactive In-Scene Props (Tea, Food, Ball, Bubbles, Zzz) ---
  const teaGroup = new THREE.Group();
  teaGroup.visible = false;
  const saucer = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.17, 0.11, 0.025, 20)),
    track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2 })),
  );
  const saucerRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.165, 0.008, 8, 24)), trimMat);
  saucerRim.rotation.x = Math.PI / 2;
  saucerRim.position.y = 0.012;

  const istikanPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.055, 0),
    new THREE.Vector2(0.068, 0.05),
    new THREE.Vector2(0.045, 0.11),
    new THREE.Vector2(0.068, 0.18),
    new THREE.Vector2(0.064, 0.18),
  ];
  const istikanGlass = new THREE.Mesh(
    track(new THREE.LatheGeometry(istikanPts, 20)),
    track(
      new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        roughness: 0.05,
        transmission: isSoftwareGl ? 0 : 0.88,
        transparent: true,
        opacity: isSoftwareGl ? 0.45 : 1,
        ior: 1.5,
      }),
    ),
  );
  istikanGlass.position.y = 0.015;

  const teaLiquid = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.055, 0.048, 0.13, 16)),
    track(new THREE.MeshStandardMaterial({ color: 0x9a3412, roughness: 0.15 })),
  );
  teaLiquid.position.y = 0.095;
  teaGroup.add(saucer, saucerRim, istikanGlass, teaLiquid);
  teaGroup.position.set(0.02, -0.25, 0.16);
  armR.forearmPivot.add(teaGroup);

  const foodGroup = new THREE.Group();
  foodGroup.visible = false;
  const foodMatMain = track(new THREE.MeshStandardMaterial({ color: 0x7c2d12, roughness: 0.65 }));
  const foodMatAccent = track(new THREE.MeshStandardMaterial({ color: 0x16a34a, roughness: 0.55 }));
  const foodMainMesh = new THREE.Mesh(track(new THREE.SphereGeometry(0.14, 16, 14)), foodMatMain);
  const foodSkewerMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.01, 0.01, 0.42, 8)), trimMat);
  foodSkewerMesh.rotation.z = Math.PI / 2;
  const foodGarnish = new THREE.Mesh(track(new THREE.SphereGeometry(0.06, 12, 10)), foodMatAccent);
  foodGarnish.position.set(0.12, 0.04, 0);
  foodGroup.add(foodMainMesh, foodSkewerMesh, foodGarnish);
  foodGroup.position.set(0, 0.92, 0.62);
  torsoGroup.add(foodGroup);

  const ballMesh = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.24, 24, 20)),
    track(
      new THREE.MeshStandardMaterial({
        map: track(createPishtenTexture(maxAniso, 0xdc2626, 0xfacc15)),
        roughness: 0.38,
      }),
    ),
  );
  ballMesh.castShadow = true;
  ballMesh.visible = false;
  root.add(ballMesh);

  // Soap Bubbles for Shower mode
  const bubbleGroup = new THREE.Group();
  bubbleGroup.visible = false;
  const bubbleMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      roughness: 0.05,
      metalness: 0.05,
      iridescence: 1.0,
      transparent: true,
      opacity: 0.58,
      clearcoat: 1.0,
    }),
  );
  const bubbleGeo = track(new THREE.SphereGeometry(0.08, 14, 12));
  const bubbles: Array<{ mesh: THREE.Mesh; speed: number; angle: number; radius: number; baseY: number }> = [];
  for (let i = 0; i < 28; i++) {
    const m = new THREE.Mesh(bubbleGeo, bubbleMat);
    m.scale.setScalar(0.45 + Math.random() * 1.15);
    bubbleGroup.add(m);
    bubbles.push({
      mesh: m,
      speed: 0.65 + Math.random() * 0.95,
      angle: Math.random() * Math.PI * 2,
      radius: 0.42 + Math.random() * 0.68,
      baseY: Math.random() * 2.2,
    });
  }
  root.add(bubbleGroup);

  // Floating Sleep 'Zzz' Bubbles
  const sleepZzzGroup = new THREE.Group();
  sleepZzzGroup.visible = false;
  const zzzMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    }),
  );
  const zzzPuffs: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const puff = new THREE.Mesh(track(new THREE.SphereGeometry(0.075 - i * 0.01, 12, 10)), zzzMat);
    sleepZzzGroup.add(puff);
    zzzPuffs.push(puff);
  }
  root.add(sleepZzzGroup);

  // --- Outfit Switcher ---
  let currentWithJamana = true;
  let currentOutfitId: KurdishOutfitId = 'emerald_kurdi';

  const setOutfit = (outfitId: KurdishOutfitId, withJamana: boolean) => {
    currentOutfitId = outfitId;
    currentWithJamana = withJamana;
    const found = KURDISH_OUTFITS.find((o) => o.id === outfitId) ?? KURDISH_OUTFITS[0];
    choghaMat.color.setHex(found.fabricHex);
    trimMat.color.setHex(found.trimHex);
    const newSashTex = track(createPishtenTexture(maxAniso, found.sashHex, found.trimHex));
    sashMat.map = newSashTex;
    sashMat.needsUpdate = true;
    jamanaGroup.visible = withJamana && outfitId !== 'night_robe';
  };

  setOutfit('emerald_kurdi', true);

  let nextBlinkAt = 2.4;
  let blinkAmount = 0;

  const update = (ctx: TomUpdateContext) => {
    const { dt, elapsed, action, actionTimer, speechLevel, micLevel, activeFood } = ctx;

    teaGroup.visible = action === 'tea';
    foodGroup.visible = action === 'eat';
    ballMesh.visible = action === 'play';
    bubbleGroup.visible = action === 'shower';
    foamGroup.visible = action === 'shower';
    sleepZzzGroup.visible = action === 'sleep';
    contactShadow.visible = action !== 'sleep';
    // Hide Jamana when showering so soap cap shows adorably!
    jamanaGroup.visible = action !== 'shower' && currentWithJamana && currentOutfitId !== 'night_robe';

    let bodyX = 0;
    let bodyY = 0;
    let bodyZ = 0;
    let bodyRotY = 0;
    let bodyRotZ = 0;
    let torsoRotX = 0;
    let headRotX = 0;
    let headRotY = 0;
    let headRotZ = 0;
    let armLRotZ = 0.14;
    let armRRotZ = -0.14;
    let armLRotX = 0;
    let armRRotX = 0;
    let foreLRotX = -0.15;
    let foreRRotX = -0.15;
    let legLRotX = 0;
    let legRRotX = 0;
    let legLY = 0.72;
    let legRY = 0.72;
    let mouthOpen = 0;
    let eyeClose = 0;
    let browTilt = 0;

    const breathe = Math.sin(elapsed * 2.1) * 0.015;
    bodyY += breathe;
    let tailSpeed = 2.2;
    let tailAmp = 0.16;

    if (elapsed >= nextBlinkAt) {
      blinkAmount = 1;
      if (elapsed >= nextBlinkAt + 0.14) {
        blinkAmount = 0;
        nextBlinkAt = elapsed + 2.5 + Math.random() * 3.2;
      }
    }

    switch (action) {
      case 'listen': {
        headRotZ = -0.22;
        headRotY = -0.12;
        armRRotZ = -0.55;
        armRRotX = -1.15;
        foreRRotX = -1.1;
        browTilt = 0.25;
        earR.rotation.z = -0.12 - micLevel * 0.25;
        break;
      }
      case 'repeat':
      case 'talk': {
        mouthOpen = Math.min(1, speechLevel * 1.15);
        headRotX = -0.04 + Math.sin(elapsed * 8) * 0.04 * speechLevel;
        headRotY = Math.sin(elapsed * 3.2) * 0.12;
        armLRotX = -0.25 - speechLevel * 0.35;
        armRRotX = -0.25 - speechLevel * 0.35;
        armLRotZ = 0.28 + speechLevel * 0.15;
        armRRotZ = -0.28 - speechLevel * 0.15;
        tailSpeed = 4.2;
        break;
      }
      case 'laugh': {
        const shake = Math.sin(elapsed * 22);
        bodyY = Math.abs(Math.sin(elapsed * 11)) * 0.06;
        torsoRotX = -0.1 + shake * 0.05;
        headRotX = -0.22 + shake * 0.08;
        mouthOpen = 0.55 + Math.abs(shake) * 0.45;
        eyeClose = 0.72;
        armLRotX = -0.85;
        armRRotX = -0.85;
        armLRotZ = -0.22;
        armRRotZ = 0.22;
        tailSpeed = 7.5;
        tailAmp = 0.3;
        break;
      }
      case 'dance': {
        const beat = elapsed * 8.2;
        bodyY = Math.abs(Math.sin(beat)) * 0.18;
        bodyRotY = Math.sin(beat * 0.5) * 0.28;
        bodyRotZ = Math.sin(beat * 0.5) * 0.09;
        headRotZ = -Math.sin(beat * 0.5) * 0.12;
        armLRotZ = 1.25 + Math.sin(beat) * 0.28;
        armRRotZ = -1.25 - Math.sin(beat) * 0.28;
        armLRotX = -0.55;
        armRRotX = -0.55;
        foreLRotX = -0.8;
        foreRRotX = -0.8;
        legLRotX = Math.max(0, Math.sin(beat)) * 0.42;
        legRRotX = Math.max(0, -Math.sin(beat)) * 0.42;
        legLY = 0.72 + Math.max(0, Math.sin(beat)) * 0.08;
        legRY = 0.72 + Math.max(0, -Math.sin(beat)) * 0.08;
        mouthOpen = 0.32;
        tailSpeed = 8.0;
        tailAmp = 0.35;
        break;
      }
      case 'sleep': {
        // Lie horizontally ON THE BED in the Bedroom! Head resting on pillow (-X), feet toward (+X)
        bodyX = 0.65;
        bodyY = 0.74 + Math.sin(elapsed * 1.4) * 0.015;
        bodyZ = -0.18;
        bodyRotZ = Math.PI / 2;
        bodyRotY = 0.18;
        headRotY = -0.32;
        headRotX = 0.12;
        eyeClose = 1.0;
        armLRotZ = 0.15;
        armRRotZ = -0.25;
        armLRotX = -0.2;
        armRRotX = -0.35;
        mouthOpen = Math.max(0, Math.sin(elapsed * 1.4) * 0.18);
        tailSpeed = 0.6;
        tailAmp = 0.05;

        zzzPuffs.forEach((p, idx) => {
          const cycle = (elapsed * 0.55 + idx * 0.25) % 1;
          p.position.set(
            -0.82 + Math.sin(elapsed * 2 + idx) * 0.08,
            1.15 + cycle * 0.95,
            -0.12,
          );
          p.scale.setScalar(0.5 + cycle * 0.7);
        });
        break;
      }
      case 'eat': {
        if (activeFood === 'kebab') {
          foodMatMain.color.setHex(0x7c2d12);
          foodMainMesh.scale.set(1.5, 0.55, 0.55);
          foodSkewerMesh.visible = true;
          foodGarnish.visible = true;
        } else if (activeFood === 'dolma') {
          foodMatMain.color.setHex(0x166534);
          foodMainMesh.scale.set(1.25, 0.65, 0.65);
          foodSkewerMesh.visible = false;
          foodGarnish.visible = true;
        } else if (activeFood === 'fish') {
          foodMatMain.color.setHex(0xd97706);
          foodMainMesh.scale.set(1.6, 0.5, 0.75);
          foodSkewerMesh.visible = false;
          foodGarnish.visible = false;
        } else if (activeFood === 'baklava') {
          foodMatMain.color.setHex(0xca8a04);
          foodMainMesh.scale.set(1.0, 0.55, 1.0);
          foodSkewerMesh.visible = false;
          foodGarnish.visible = true;
        } else {
          foodMatMain.color.setHex(0xdc2626);
          foodMainMesh.scale.set(1.2, 0.9, 0.5);
          foodSkewerMesh.visible = false;
          foodGarnish.visible = true;
        }

        const biteProgress = Math.min(1, actionTimer / 2.2);
        foodGroup.scale.setScalar(Math.max(0.15, 1 - biteProgress * 0.85));
        foodGroup.position.y = 0.92 + Math.sin(elapsed * 6) * 0.03;

        mouthOpen = Math.abs(Math.sin(elapsed * 14)) * 0.65;
        headRotX = 0.08 + Math.sin(elapsed * 14) * 0.07;
        armRRotX = -0.9;
        armRRotZ = 0.2;
        foreRRotX = -0.7;
        eyeClose = 0.45;
        break;
      }
      case 'tea': {
        armRRotX = -1.05;
        armRRotZ = 0.28;
        foreRRotX = -0.65 + Math.sin(elapsed * 2.5) * 0.15;
        headRotX = 0.12 + Math.sin(elapsed * 2.5) * 0.06;
        eyeClose = 0.55;
        mouthOpen = 0.2 + Math.max(0, Math.sin(elapsed * 3)) * 0.2;
        break;
      }
      case 'play': {
        const bounce = Math.abs(Math.sin(elapsed * 6.5));
        ballMesh.position.set(Math.sin(elapsed * 2.4) * 0.55, 0.28 + bounce * 0.95, 0.95);
        ballMesh.rotation.x += dt * 5;
        ballMesh.rotation.z += dt * 3;
        headRotY = Math.sin(elapsed * 2.4) * 0.35;
        headRotX = -bounce * 0.25;
        armLRotX = -0.75 + Math.sin(elapsed * 6.5) * 0.45;
        armRRotX = -0.75 - Math.sin(elapsed * 6.5) * 0.45;
        bodyY = bounce * 0.09;
        tailSpeed = 6.0;
        break;
      }
      case 'shower': {
        // Standing inside the bathroom shower tub scrubbing happily!
        bodyY = 0.18 + Math.abs(Math.sin(elapsed * 8)) * 0.03;
        const wiggle = Math.sin(elapsed * 11);
        bodyRotY = wiggle * 0.2;
        headRotZ = wiggle * 0.14;
        armLRotX = -1.1 + Math.sin(elapsed * 12) * 0.25;
        armRRotX = -1.1 - Math.sin(elapsed * 12) * 0.25;
        armLRotZ = 0.42;
        armRRotZ = -0.42;
        foreLRotX = -0.95;
        foreRRotX = -0.95;
        eyeClose = 0.72;
        mouthOpen = 0.28;
        bubbles.forEach((b) => {
          const y = ((b.baseY + elapsed * b.speed) % 2.4) + 0.2;
          b.mesh.position.set(
            Math.cos(b.angle + elapsed * 0.9) * b.radius,
            y,
            Math.sin(b.angle + elapsed * 0.9) * b.radius,
          );
        });
        break;
      }
      case 'headReact': {
        headRotZ = Math.sin(elapsed * 16) * 0.22;
        headRotX = -0.15;
        eyeClose = 0.65;
        mouthOpen = 0.25;
        tailSpeed = 5.5;
        break;
      }
      case 'bellyReact': {
        const squirm = Math.sin(elapsed * 20);
        torsoRotX = -0.14;
        bodyRotZ = squirm * 0.12;
        armLRotX = -0.7;
        armRRotX = -0.7;
        armLRotZ = -0.35;
        armRRotZ = 0.35;
        mouthOpen = 0.6 + Math.abs(squirm) * 0.35;
        eyeClose = 0.65;
        break;
      }
      case 'footReact': {
        const hop = Math.abs(Math.sin(elapsed * 12));
        bodyY = hop * 0.28;
        legLRotX = 0.65;
        legLY = 0.85;
        headRotX = -0.25;
        mouthOpen = 0.82;
        browTilt = -0.35;
        armLRotZ = 0.95;
        armRRotZ = -0.95;
        break;
      }
      case 'tailReact': {
        bodyRotY = Math.sin(elapsed * 12) * 0.55;
        headRotY = -0.45;
        mouthOpen = 0.65;
        tailSpeed = 12;
        tailAmp = 0.45;
        break;
      }
      default: {
        headRotY = Math.sin(elapsed * 0.8) * 0.08;
        headRotZ = Math.sin(elapsed * 0.55) * 0.04;
        break;
      }
    }

    const lambda = 12;
    bodyRoot.position.x = THREE.MathUtils.damp(bodyRoot.position.x, bodyX, lambda, dt);
    bodyRoot.position.y = THREE.MathUtils.damp(bodyRoot.position.y, bodyY, lambda, dt);
    bodyRoot.position.z = THREE.MathUtils.damp(bodyRoot.position.z, bodyZ, lambda, dt);
    bodyRoot.rotation.y = THREE.MathUtils.damp(bodyRoot.rotation.y, bodyRotY, lambda, dt);
    bodyRoot.rotation.z = THREE.MathUtils.damp(bodyRoot.rotation.z, bodyRotZ, lambda, dt);

    torsoGroup.rotation.x = THREE.MathUtils.damp(torsoGroup.rotation.x, torsoRotX, lambda, dt);
    headPivot.rotation.x = THREE.MathUtils.damp(headPivot.rotation.x, headRotX, lambda, dt);
    headPivot.rotation.y = THREE.MathUtils.damp(headPivot.rotation.y, headRotY, lambda, dt);
    headPivot.rotation.z = THREE.MathUtils.damp(headPivot.rotation.z, headRotZ, lambda, dt);

    armL.armPivot.rotation.z = THREE.MathUtils.damp(armL.armPivot.rotation.z, armLRotZ, lambda, dt);
    armR.armPivot.rotation.z = THREE.MathUtils.damp(armR.armPivot.rotation.z, armRRotZ, lambda, dt);
    armL.armPivot.rotation.x = THREE.MathUtils.damp(armL.armPivot.rotation.x, armLRotX, lambda, dt);
    armR.armPivot.rotation.x = THREE.MathUtils.damp(armR.armPivot.rotation.x, armRRotX, lambda, dt);
    armL.forearmPivot.rotation.x = THREE.MathUtils.damp(armL.forearmPivot.rotation.x, foreLRotX, lambda, dt);
    armR.forearmPivot.rotation.x = THREE.MathUtils.damp(armR.forearmPivot.rotation.x, foreRRotX, lambda, dt);

    legL.rotation.x = THREE.MathUtils.damp(legL.rotation.x, legLRotX, lambda, dt);
    legR.rotation.x = THREE.MathUtils.damp(legR.rotation.x, legRRotX, lambda, dt);
    legL.position.y = THREE.MathUtils.damp(legL.position.y, legLY, lambda, dt);
    legR.position.y = THREE.MathUtils.damp(legR.position.y, legRY, lambda, dt);

    const targetJawRot = THREE.MathUtils.clamp(mouthOpen, 0, 1) * 0.56;
    jawPivot.rotation.x = THREE.MathUtils.damp(jawPivot.rotation.x, targetJawRot, 22, dt);

    const lidAmount = Math.max(eyeClose, blinkAmount);
    const upperTarget = THREE.MathUtils.lerp(-Math.PI * 0.44, 0.06, lidAmount);
    const lowerTarget = THREE.MathUtils.lerp(Math.PI * 0.44, -0.02, lidAmount);
    eyeL.upperLid.rotation.x = THREE.MathUtils.damp(eyeL.upperLid.rotation.x, upperTarget, 24, dt);
    eyeR.upperLid.rotation.x = THREE.MathUtils.damp(eyeR.upperLid.rotation.x, upperTarget, 24, dt);
    eyeL.lowerLid.rotation.x = THREE.MathUtils.damp(eyeL.lowerLid.rotation.x, lowerTarget, 24, dt);
    eyeR.lowerLid.rotation.x = THREE.MathUtils.damp(eyeR.lowerLid.rotation.x, lowerTarget, 24, dt);

    eyeL.brow.rotation.z = THREE.MathUtils.damp(eyeL.brow.rotation.z, Math.PI / 2 + 0.1 + browTilt, 14, dt);
    eyeR.brow.rotation.z = THREE.MathUtils.damp(eyeR.brow.rotation.z, Math.PI / 2 - 0.1 - browTilt, 14, dt);

    earL.rotation.z = 0.28 + Math.sin(elapsed * 1.9) * 0.04;
    if (action !== 'listen') {
      earR.rotation.z = -0.28 - Math.sin(elapsed * 2.3 + 1.1) * 0.04;
    }
    tailPivot.rotation.y = Math.sin(elapsed * tailSpeed) * tailAmp;
    tailPivot.rotation.x = Math.cos(elapsed * tailSpeed * 0.5) * (tailAmp * 0.35);

    contactShadow.scale.setScalar(Math.max(0.65, 1 - bodyRoot.position.y * 0.9));
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return {
    root,
    hitTargets,
    setOutfit,
    update,
    dispose,
  };
}
