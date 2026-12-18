import * as THREE from 'three';
import { RoomType } from '../types/game';
import {
  createBathroomTileTexture,
  createKurdishCushionTexture,
  createKurdishRugTexture,
  createKurdistanFlagTexture,
  createQuiltTexture,
  createStoneWallTexture,
  createWoodFloorTexture,
} from './proceduralTextures';

export interface KurdishHouseRig {
  group: THREE.Group;
  setRoom: (room: RoomType) => void;
  update: (elapsed: number, dayNightMix: number, isShowering: boolean) => void;
  dispose: () => void;
}

export function buildKurdishHouse(maxAniso: number): KurdishHouseRig {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Shared materials
  const { map: woodMap, bump: woodBump } = createWoodFloorTexture(maxAniso);
  track(woodMap);
  track(woodBump);
  const floorMat = track(
    new THREE.MeshStandardMaterial({
      map: woodMap,
      bumpMap: woodBump,
      bumpScale: 0.02,
      roughness: 0.58,
      metalness: 0.06,
    }),
  );

  const { map: wallMap, bump: wallBump } = createStoneWallTexture(maxAniso);
  track(wallMap);
  track(wallBump);
  const wallMat = track(
    new THREE.MeshStandardMaterial({
      map: wallMap,
      bumpMap: wallBump,
      bumpScale: 0.03,
      roughness: 0.86,
      metalness: 0.02,
    }),
  );

  const timberMat = track(
    new THREE.MeshStandardMaterial({
      color: 0x4a2c18,
      roughness: 0.55,
      metalness: 0.06,
    }),
  );

  const brassMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      metalness: 0.88,
      roughness: 0.2,
    }),
  );

  const flagTex = track(createKurdistanFlagTexture(maxAniso));
  const rugTex = track(createKurdishRugTexture(maxAniso));
  const cushionTexRed = track(createKurdishCushionTexture(maxAniso, '#881337'));
  const cushionTexTeal = track(createKurdishCushionTexture(maxAniso, '#115e59'));

  // ============================================================================
  // ROOM 1: KURDISH DIWAN (ژووری دانیشتن)
  // ============================================================================
  const diwanGroup = new THREE.Group();
  group.add(diwanGroup);

  const floor = new THREE.Mesh(track(new THREE.PlaneGeometry(16, 14)), floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  diwanGroup.add(floor);

  const rugMat = track(new THREE.MeshStandardMaterial({ map: rugTex, roughness: 0.92 }));
  const rug = new THREE.Mesh(track(new THREE.BoxGeometry(5.8, 0.04, 4.4)), rugMat);
  rug.position.set(0, 0.02, 0.45);
  rug.receiveShadow = true;
  diwanGroup.add(rug);

  const fringeGeo = track(new THREE.BoxGeometry(0.14, 0.02, 4.3));
  const fringeMat = track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.95 }));
  const fringeL = new THREE.Mesh(fringeGeo, fringeMat);
  fringeL.position.set(-2.97, 0.015, 0.45);
  const fringeR = new THREE.Mesh(fringeGeo, fringeMat);
  fringeR.position.set(2.97, 0.015, 0.45);
  diwanGroup.add(fringeL, fringeR);

  // Back wall with arched window opening
  const wallShape = new THREE.Shape();
  wallShape.moveTo(-8, 0);
  wallShape.lineTo(8, 0);
  wallShape.lineTo(8, 6.5);
  wallShape.lineTo(-8, 6.5);
  wallShape.closePath();

  const winHole = new THREE.Path();
  winHole.moveTo(-1.55, 1.55);
  winHole.lineTo(1.55, 1.55);
  winHole.lineTo(1.55, 3.6);
  winHole.absarc(0, 3.6, 1.55, 0, Math.PI, false);
  winHole.lineTo(-1.55, 1.55);
  wallShape.holes.push(winHole);

  const backWallGeo = track(
    new THREE.ExtrudeGeometry(wallShape, { depth: 0.35, bevelEnabled: false, curveSegments: 24 }),
  );
  const backWall = new THREE.Mesh(backWallGeo, wallMat);
  backWall.position.set(0, 0, -4.1);
  backWall.receiveShadow = true;
  diwanGroup.add(backWall);

  const sideWallGeo = track(new THREE.BoxGeometry(0.35, 6.5, 14));
  const leftWall = new THREE.Mesh(sideWallGeo, wallMat);
  leftWall.position.set(-7.6, 3.25, 2.5);
  leftWall.receiveShadow = true;
  const rightWall = new THREE.Mesh(sideWallGeo, wallMat);
  rightWall.position.set(7.6, 3.25, 2.5);
  rightWall.receiveShadow = true;
  diwanGroup.add(leftWall, rightWall);

  const baseTrim = new THREE.Mesh(track(new THREE.BoxGeometry(15.2, 0.45, 0.12)), timberMat);
  baseTrim.position.set(0, 0.225, -3.72);
  diwanGroup.add(baseTrim);

  for (let x = -5.5; x <= 5.5; x += 2.75) {
    const beam = new THREE.Mesh(track(new THREE.BoxGeometry(0.28, 0.32, 13)), timberMat);
    beam.position.set(x, 6.2, 2.2);
    diwanGroup.add(beam);
  }

  const sill = new THREE.Mesh(track(new THREE.BoxGeometry(3.55, 0.16, 0.56)), timberMat);
  sill.position.set(0, 1.52, -3.9);
  sill.castShadow = true;
  const mullionV = new THREE.Mesh(track(new THREE.BoxGeometry(0.08, 3.45, 0.08)), timberMat);
  mullionV.position.set(0, 3.32, -3.92);
  const mullionH = new THREE.Mesh(track(new THREE.BoxGeometry(3.1, 0.08, 0.08)), timberMat);
  mullionH.position.set(0, 2.7, -3.92);
  diwanGroup.add(sill, mullionV, mullionH);

  // Exterior Zagros Sky & Mountains
  const skyMat = track(new THREE.MeshBasicMaterial({ color: 0x7dd3fc }));
  const skyMesh = new THREE.Mesh(track(new THREE.PlaneGeometry(24, 14)), skyMat);
  skyMesh.position.set(0, 4.2, -12.5);
  diwanGroup.add(skyMesh);

  const sunDisc = new THREE.Mesh(
    track(new THREE.CircleGeometry(0.65, 32)),
    track(new THREE.MeshBasicMaterial({ color: 0xfef08a })),
  );
  sunDisc.position.set(1.2, 4.6, -11.5);
  diwanGroup.add(sunDisc);

  const moonDisc = new THREE.Mesh(
    track(new THREE.CircleGeometry(0.45, 32)),
    track(new THREE.MeshBasicMaterial({ color: 0xf8fafc })),
  );
  moonDisc.position.set(-1.1, 4.7, -11.4);
  diwanGroup.add(moonDisc);

  const starCount = 130;
  const starPos = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 14;
    starPos[i * 3 + 1] = 2.5 + Math.random() * 6;
    starPos[i * 3 + 2] = -11.8;
  }
  const starGeo = track(new THREE.BufferGeometry());
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  const starMat = track(new THREE.PointsMaterial({ color: 0xffffff, size: 0.09, transparent: true, opacity: 0 }));
  diwanGroup.add(new THREE.Points(starGeo, starMat));

  const mtnMat1 = track(new THREE.MeshStandardMaterial({ color: 0x3b5949, roughness: 0.95 }));
  const mtnMat2 = track(new THREE.MeshStandardMaterial({ color: 0x263f38, roughness: 0.95 }));
  [
    { x: -3.2, z: -9.5, r: 3.1, h: 3.8, mat: mtnMat2 },
    { x: 0.4, z: -10.2, r: 3.8, h: 4.5, mat: mtnMat2 },
    { x: 3.6, z: -9.2, r: 2.9, h: 3.4, mat: mtnMat2 },
    { x: -1.6, z: -7.8, r: 2.6, h: 2.6, mat: mtnMat1 },
    { x: 2.1, z: -7.6, r: 2.8, h: 2.5, mat: mtnMat1 },
  ].forEach((p) => {
    const cone = new THREE.Mesh(track(new THREE.ConeGeometry(p.r, p.h, 7)), p.mat);
    cone.position.set(p.x, p.h * 0.45, p.z);
    diwanGroup.add(cone);
  });

  // Cushions
  const cushionMatRed = track(new THREE.MeshStandardMaterial({ map: cushionTexRed, roughness: 0.85 }));
  const cushionMatTeal = track(new THREE.MeshStandardMaterial({ map: cushionTexTeal, roughness: 0.85 }));
  const matGeo = track(new THREE.BoxGeometry(2.5, 0.28, 1.0));
  const mattressL = new THREE.Mesh(matGeo, cushionMatRed);
  mattressL.position.set(-3.3, 0.14, -3.15);
  mattressL.castShadow = true;
  mattressL.receiveShadow = true;
  const mattressR = new THREE.Mesh(matGeo, cushionMatTeal);
  mattressR.position.set(3.3, 0.14, -3.15);
  mattressR.castShadow = true;
  mattressR.receiveShadow = true;
  diwanGroup.add(mattressL, mattressR);

  const bolsterGeo = track(new THREE.CylinderGeometry(0.18, 0.18, 0.88, 18));
  [-3.8, -2.8, 2.8, 3.8].forEach((x, idx) => {
    const b = new THREE.Mesh(bolsterGeo, idx % 2 === 0 ? cushionMatTeal : cushionMatRed);
    b.rotation.z = Math.PI / 2;
    b.position.set(x, 0.44, -3.45);
    b.castShadow = true;
    diwanGroup.add(b);
  });

  // Kurdistan Flag on brass pole
  const flagGroup = new THREE.Group();
  flagGroup.position.set(-2.3, 0, -2.45);
  const flagBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.3, 0.14, 24)), brassMat);
  flagBase.position.y = 0.07;
  const pole = new THREE.Mesh(track(new THREE.CylinderGeometry(0.032, 0.036, 3.25, 16)), brassMat);
  pole.position.y = 1.68;
  const finial = new THREE.Mesh(track(new THREE.SphereGeometry(0.075, 16, 16)), brassMat);
  finial.position.y = 3.34;

  const flagGeo = track(new THREE.PlaneGeometry(1.45, 0.96, 18, 8));
  flagGeo.translate(0.725, 0, 0);
  const flagMat = track(
    new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.55, metalness: 0.05, side: THREE.DoubleSide }),
  );
  const flagMesh = new THREE.Mesh(flagGeo, flagMat);
  flagMesh.position.set(0.02, 2.72, 0);
  flagMesh.rotation.y = 0.28;
  flagMesh.castShadow = true;
  flagGroup.add(flagBase, pole, finial, flagMesh);
  diwanGroup.add(flagGroup);

  const flagPosAttr = flagGeo.attributes.position as THREE.BufferAttribute;
  const flagOrigZ = new Float32Array(flagPosAttr.count);
  for (let i = 0; i < flagPosAttr.count; i++) flagOrigZ[i] = flagPosAttr.getZ(i);

  // Brass Samovar Table
  const tableGroup = new THREE.Group();
  tableGroup.position.set(2.35, 0, -2.05);
  const tableTop = new THREE.Mesh(track(new THREE.CylinderGeometry(0.55, 0.52, 0.07, 18)), timberMat);
  tableTop.position.y = 0.72;
  tableTop.castShadow = true;
  const tableStem = new THREE.Mesh(track(new THREE.CylinderGeometry(0.11, 0.16, 0.68, 12)), timberMat);
  tableStem.position.y = 0.36;
  const tableFoot = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.34, 0.08, 12)), timberMat);
  tableFoot.position.y = 0.04;
  tableGroup.add(tableTop, tableStem, tableFoot);

  const samovarPts = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.16, 0),
    new THREE.Vector2(0.12, 0.06),
    new THREE.Vector2(0.22, 0.24),
    new THREE.Vector2(0.18, 0.44),
    new THREE.Vector2(0.09, 0.54),
    new THREE.Vector2(0.13, 0.58),
    new THREE.Vector2(0, 0.58),
  ];
  const samovar = new THREE.Mesh(track(new THREE.LatheGeometry(samovarPts, 24)), brassMat);
  samovar.position.y = 0.755;
  samovar.castShadow = true;
  const teapot = new THREE.Mesh(track(new THREE.SphereGeometry(0.12, 18, 16)), brassMat);
  teapot.scale.set(1.15, 0.85, 1.15);
  teapot.position.y = 1.42;
  tableGroup.add(samovar, teapot);

  const steamCount = 16;
  const steamPos = new Float32Array(steamCount * 3);
  for (let i = 0; i < steamCount; i++) {
    steamPos[i * 3] = (Math.random() - 0.5) * 0.1;
    steamPos[i * 3 + 1] = 1.54 + Math.random() * 0.6;
    steamPos[i * 3 + 2] = (Math.random() - 0.5) * 0.1;
  }
  const steamGeo = track(new THREE.BufferGeometry());
  steamGeo.setAttribute('position', new THREE.BufferAttribute(steamPos, 3));
  const samovarSteam = new THREE.Points(
    steamGeo,
    track(new THREE.PointsMaterial({ color: 0xffffff, size: 0.08, transparent: true, opacity: 0.32, depthWrite: false })),
  );
  tableGroup.add(samovarSteam);
  diwanGroup.add(tableGroup);

  // Daf Drum on Wall
  const dafGroup = new THREE.Group();
  dafGroup.position.set(3.2, 2.75, -3.72);
  const dafRim = new THREE.Mesh(track(new THREE.TorusGeometry(0.42, 0.045, 12, 32)), timberMat);
  const dafSkin = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.4, 0.4, 0.03, 32)),
    track(new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.78 })),
  );
  dafSkin.rotation.x = Math.PI / 2;
  dafGroup.add(dafRim, dafSkin);
  diwanGroup.add(dafGroup);

  // Hanging Brass Lantern
  const lanternGroup = new THREE.Group();
  lanternGroup.position.set(0, 5.1, -0.35);
  const chain = new THREE.Mesh(track(new THREE.CylinderGeometry(0.02, 0.02, 1.2, 8)), brassMat);
  chain.position.y = 0.7;
  const lanternCap = new THREE.Mesh(track(new THREE.ConeGeometry(0.32, 0.25, 8)), brassMat);
  lanternCap.position.y = 0.18;
  const lanternBulbMat = track(
    new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffb703, emissiveIntensity: 0.4, roughness: 0.25 }),
  );
  const lanternGlobe = new THREE.Mesh(track(new THREE.SphereGeometry(0.22, 16, 16)), lanternBulbMat);
  lanternGlobe.position.y = -0.04;
  lanternGroup.add(chain, lanternCap, lanternGlobe);
  diwanGroup.add(lanternGroup);

  const lanternLight = new THREE.PointLight(0xffb74d, 0.8, 14, 1.5);
  lanternLight.position.set(0, 4.7, -0.2);
  diwanGroup.add(lanternLight);

  const windowLight = new THREE.SpotLight(0xfff4d6, 2.2, 18, Math.PI / 4, 0.55, 1.2);
  windowLight.position.set(0, 4.3, -6.2);
  windowLight.target.position.set(0, 0.6, 0.5);
  diwanGroup.add(windowLight, windowLight.target);

  // ============================================================================
  // ROOM 2: 3D BATHROOM (حەمام)
  // ============================================================================
  const bathroomGroup = new THREE.Group();
  bathroomGroup.visible = false;
  group.add(bathroomGroup);

  const { map: tileMap, bump: tileBump } = createBathroomTileTexture(maxAniso);
  track(tileMap);
  track(tileBump);
  const tileMat = track(
    new THREE.MeshStandardMaterial({
      map: tileMap,
      bumpMap: tileBump,
      bumpScale: 0.015,
      roughness: 0.28,
      metalness: 0.08,
    }),
  );

  const bathFloor = new THREE.Mesh(track(new THREE.PlaneGeometry(16, 14)), tileMat);
  bathFloor.rotation.x = -Math.PI / 2;
  bathFloor.receiveShadow = true;
  bathroomGroup.add(bathFloor);

  const bathBackWall = new THREE.Mesh(track(new THREE.BoxGeometry(16, 6.5, 0.35)), tileMat);
  bathBackWall.position.set(0, 3.25, -3.5);
  bathBackWall.receiveShadow = true;
  const bathLeftWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.35, 6.5, 14)), tileMat);
  bathLeftWall.position.set(-6.5, 3.25, 2.5);
  const bathRightWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.35, 6.5, 14)), tileMat);
  bathRightWall.position.set(6.5, 3.25, 2.5);
  bathroomGroup.add(bathBackWall, bathLeftWall, bathRightWall);

  // Porcelain Shower Basin / Bathtub under Tom
  const porcelainMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0xf8fafc,
      roughness: 0.14,
      metalness: 0.04,
      clearcoat: 0.85,
      clearcoatRoughness: 0.1,
    }),
  );

  const tubRim = new THREE.Mesh(track(new THREE.TorusGeometry(1.18, 0.12, 16, 40)), porcelainMat);
  tubRim.rotation.x = Math.PI / 2;
  tubRim.position.set(0, 0.22, 0.35);
  tubRim.scale.set(1.15, 0.95, 1);
  tubRim.castShadow = true;
  tubRim.receiveShadow = true;

  const tubBase = new THREE.Mesh(track(new THREE.CylinderGeometry(1.22, 1.08, 0.24, 36)), porcelainMat);
  tubBase.position.set(0, 0.12, 0.35);
  tubBase.scale.set(1.12, 1, 0.92);
  tubBase.receiveShadow = true;

  const waterSurfaceMat = track(
    new THREE.MeshPhysicalMaterial({
      color: 0x7dd3fc,
      roughness: 0.08,
      transparent: true,
      opacity: 0.72,
      clearcoat: 1.0,
    }),
  );
  const tubWater = new THREE.Mesh(track(new THREE.CylinderGeometry(1.06, 1.06, 0.03, 32)), waterSurfaceMat);
  tubWater.position.set(0, 0.2, 0.35);
  tubWater.scale.set(1.1, 1, 0.9);
  bathroomGroup.add(tubRim, tubBase, tubWater);

  // Tall Curved Brass Overhead Shower Pipe + Shower Rose
  const showerCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.2, -0.85),
    new THREE.Vector3(0, 2.75, -0.85),
    new THREE.Vector3(0, 3.15, -0.35),
    new THREE.Vector3(0, 3.05, 0.35),
  ]);
  const showerPipe = new THREE.Mesh(track(new THREE.TubeGeometry(showerCurve, 28, 0.04, 12, false)), brassMat);
  showerPipe.castShadow = true;
  const showerHead = new THREE.Mesh(track(new THREE.ConeGeometry(0.24, 0.16, 20)), brassMat);
  showerHead.position.set(0, 2.96, 0.35);
  bathroomGroup.add(showerPipe, showerHead);

  // Falling Animated Water Droplets from Showerhead
  const dropCount = 140;
  const dropPos = new Float32Array(dropCount * 3);
  for (let i = 0; i < dropCount; i++) {
    const r = Math.random() * 0.28;
    const a = Math.random() * Math.PI * 2;
    dropPos[i * 3] = Math.cos(a) * r;
    dropPos[i * 3 + 1] = 0.25 + Math.random() * 2.65;
    dropPos[i * 3 + 2] = 0.35 + Math.sin(a) * r;
  }
  const dropGeo = track(new THREE.BufferGeometry());
  dropGeo.setAttribute('position', new THREE.BufferAttribute(dropPos, 3));
  const dropMat = track(
    new THREE.PointsMaterial({ color: 0xe0f2fe, size: 0.055, transparent: true, opacity: 0.8 }),
  );
  const showerWaterDrops = new THREE.Points(dropGeo, dropMat);
  bathroomGroup.add(showerWaterDrops);

  // Vanity Cabinet + Glossy Mirror + Shampoo Bottles (Left)
  const vanityGroup = new THREE.Group();
  vanityGroup.position.set(-2.35, 0, -2.55);
  const cabinet = new THREE.Mesh(track(new THREE.BoxGeometry(1.3, 0.9, 0.7)), timberMat);
  cabinet.position.y = 0.45;
  cabinet.castShadow = true;
  const sinkBasin = new THREE.Mesh(track(new THREE.CylinderGeometry(0.32, 0.22, 0.18, 20)), porcelainMat);
  sinkBasin.position.y = 0.96;
  const mirrorFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.05, 1.35, 0.08)), brassMat);
  mirrorFrame.position.set(0, 1.85, -0.25);
  const mirrorGlass = new THREE.Mesh(
    track(new THREE.PlaneGeometry(0.92, 1.22)),
    track(new THREE.MeshStandardMaterial({ color: 0xdbeafe, metalness: 0.95, roughness: 0.05 })),
  );
  mirrorGlass.position.set(0, 1.85, -0.2);

  // Colorful soap bottles
  const bottle1 = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.06, 0.07, 0.22, 12)),
    track(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.25 })),
  );
  bottle1.position.set(0.42, 1.01, 0.1);
  const bottle2 = new THREE.Mesh(
    track(new THREE.CylinderGeometry(0.055, 0.06, 0.18, 12)),
    track(new THREE.MeshStandardMaterial({ color: 0xf43f5e, roughness: 0.25 })),
  );
  bottle2.position.set(-0.42, 0.99, 0.12);
  vanityGroup.add(cabinet, sinkBasin, mirrorFrame, mirrorGlass, bottle1, bottle2);
  bathroomGroup.add(vanityGroup);

  // Brass Towel Rack + Folded Fluffy Towels (Right)
  const towelRack = new THREE.Group();
  towelRack.position.set(2.2, 1.45, -3.15);
  const rackBar = new THREE.Mesh(track(new THREE.CylinderGeometry(0.025, 0.025, 1.1, 12)), brassMat);
  rackBar.rotation.z = Math.PI / 2;
  const towel1 = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.42, 0.72, 0.1)),
    track(new THREE.MeshStandardMaterial({ color: 0xbe123c, roughness: 0.92 })),
  );
  towel1.position.set(-0.24, -0.34, 0.04);
  const towel2 = new THREE.Mesh(
    track(new THREE.BoxGeometry(0.42, 0.68, 0.1)),
    track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.92 })),
  );
  towel2.position.set(0.24, -0.32, 0.04);
  towelRack.add(rackBar, towel1, towel2);
  bathroomGroup.add(towelRack);

  const bathLight = new THREE.PointLight(0xe0f2fe, 1.6, 12, 1.4);
  bathLight.position.set(0, 4.4, 0.4);
  bathroomGroup.add(bathLight);

  // ============================================================================
  // ROOM 3: 3D BEDROOM (ژووری خەوتن)
  // ============================================================================
  const bedroomGroup = new THREE.Group();
  bedroomGroup.visible = false;
  group.add(bedroomGroup);

  const bedFloor = new THREE.Mesh(track(new THREE.PlaneGeometry(16, 14)), floorMat);
  bedFloor.rotation.x = -Math.PI / 2;
  bedFloor.receiveShadow = true;
  bedroomGroup.add(bedFloor);

  const bedBackWall = new THREE.Mesh(track(new THREE.BoxGeometry(16, 6.5, 0.35)), wallMat);
  bedBackWall.position.set(0, 3.25, -3.5);
  bedBackWall.receiveShadow = true;
  const bedLeftWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.35, 6.5, 14)), wallMat);
  bedLeftWall.position.set(-6.5, 3.25, 2.5);
  const bedRightWall = new THREE.Mesh(track(new THREE.BoxGeometry(0.35, 6.5, 14)), wallMat);
  bedRightWall.position.set(6.5, 3.25, 2.5);
  bedroomGroup.add(bedBackWall, bedLeftWall, bedRightWall);

  // Bedside Rug
  const bedRug = new THREE.Mesh(track(new THREE.BoxGeometry(4.6, 0.035, 3.4)), rugMat);
  bedRug.position.set(0, 0.018, 0.25);
  bedRug.receiveShadow = true;
  bedroomGroup.add(bedRug);

  // Carved Kurdish Wooden Bed (jêga) centered for Tom to sleep horizontally on!
  const bedGroup = new THREE.Group();
  bedGroup.position.set(0, 0.035, 0.15);
  bedroomGroup.add(bedGroup);

  const bedFrame = new THREE.Mesh(track(new THREE.BoxGeometry(2.65, 0.34, 1.55)), timberMat);
  bedFrame.position.y = 0.22;
  bedFrame.castShadow = true;
  bedFrame.receiveShadow = true;

  // Headboard on the left (-X) so Tom's head faces camera clearly when lying down!
  const headboard = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 1.25, 1.64)), timberMat);
  headboard.position.set(-1.3, 0.68, 0);
  headboard.castShadow = true;
  const footboard = new THREE.Mesh(track(new THREE.BoxGeometry(0.14, 0.72, 1.64)), timberMat);
  footboard.position.set(1.3, 0.42, 0);
  footboard.castShadow = true;

  // Soft white mattress
  const mattress = new THREE.Mesh(
    track(new THREE.BoxGeometry(2.48, 0.24, 1.44)),
    track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 })),
  );
  mattress.position.y = 0.46;
  mattress.receiveShadow = true;

  // Plump Pillow on left side of bed
  const pillow = new THREE.Mesh(
    track(new THREE.SphereGeometry(0.32, 20, 14)),
    track(new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.88 })),
  );
  pillow.scale.set(0.85, 0.42, 1.55);
  pillow.position.set(-0.92, 0.64, 0);
  pillow.castShadow = true;

  // Embroidered Kurdish Quilt draped over lower half of the bed
  const quiltTex = track(createQuiltTexture(maxAniso));
  const quilt = new THREE.Mesh(
    track(new THREE.BoxGeometry(1.42, 0.16, 1.5)),
    track(new THREE.MeshStandardMaterial({ map: quiltTex, roughness: 0.88 })),
  );
  quilt.position.set(0.42, 0.61, 0);
  quilt.castShadow = true;
  quilt.receiveShadow = true;

  bedGroup.add(bedFrame, headboard, footboard, mattress, pillow, quilt);

  // Nightstand + Warm Glowing Bedside Lamp (Left of Bed)
  const nightstand = new THREE.Group();
  nightstand.position.set(-2.05, 0, -0.35);
  const standBody = new THREE.Mesh(track(new THREE.BoxGeometry(0.68, 0.72, 0.64)), timberMat);
  standBody.position.y = 0.36;
  standBody.castShadow = true;
  const lampBase = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.12, 0.22, 14)), brassMat);
  lampBase.position.y = 0.83;
  const lampShadeMat = track(
    new THREE.MeshStandardMaterial({
      color: 0xfef08a,
      emissive: 0xf59e0b,
      emissiveIntensity: 1.5,
      roughness: 0.4,
    }),
  );
  const lampShade = new THREE.Mesh(track(new THREE.ConeGeometry(0.24, 0.28, 18)), lampShadeMat);
  lampShade.position.y = 1.05;
  const lampLight = new THREE.PointLight(0xffb74d, 2.2, 10, 1.5);
  lampLight.position.set(0, 1.05, 0.15);
  nightstand.add(standBody, lampBase, lampShade, lampLight);
  bedroomGroup.add(nightstand);

  // Framed Kurdistan Flag Banner on Bedroom Wall
  const bedFlagFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.55, 1.05, 0.06)), timberMat);
  bedFlagFrame.position.set(0, 2.55, -3.28);
  const bedFlagArt = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.38, 0.88)),
    track(new THREE.MeshStandardMaterial({ map: flagTex, roughness: 0.55 })),
  );
  bedFlagArt.position.set(0, 2.55, -3.24);
  bedroomGroup.add(bedFlagFrame, bedFlagArt);

  // Night Window with Crescent Moon (Right Wall / Back Right)
  const bedWinFrame = new THREE.Mesh(track(new THREE.BoxGeometry(1.55, 1.85, 0.1)), timberMat);
  bedWinFrame.position.set(2.3, 2.45, -3.28);
  const bedWinSky = new THREE.Mesh(
    track(new THREE.PlaneGeometry(1.36, 1.66)),
    track(new THREE.MeshBasicMaterial({ color: 0x0f172a })),
  );
  bedWinSky.position.set(2.3, 2.45, -3.22);
  const bedWinMoon = new THREE.Mesh(
    track(new THREE.CircleGeometry(0.2, 24)),
    track(new THREE.MeshBasicMaterial({ color: 0xfef08a })),
  );
  bedWinMoon.position.set(2.55, 2.85, -3.21);
  bedroomGroup.add(bedWinFrame, bedWinSky, bedWinMoon);

  // ============================================================================
  // Room Switch & Per-Frame Update
  // ============================================================================
  const dayColor = new THREE.Color(0x7dd3fc);
  const nightColor = new THREE.Color(0x0b152c);
  const dayWinColor = new THREE.Color(0xfff5db);
  const nightWinColor = new THREE.Color(0x60a5fa);

  const setRoom = (room: RoomType) => {
    diwanGroup.visible = room === 'diwan';
    bathroomGroup.visible = room === 'bathroom';
    bedroomGroup.visible = room === 'bedroom';
  };

  const update = (elapsed: number, dayNightMix: number, isShowering: boolean) => {
    if (diwanGroup.visible) {
      for (let i = 0; i < flagPosAttr.count; i++) {
        const x = flagPosAttr.getX(i);
        const wave = Math.sin(x * 4.2 - elapsed * 3.1) * (x * 0.055);
        flagPosAttr.setZ(i, flagOrigZ[i] + wave);
      }
      flagPosAttr.needsUpdate = true;

      const sAttr = steamGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < steamCount; i++) {
        let y = sAttr.getY(i) + 0.006;
        if (y > 2.25) y = 1.54;
        sAttr.setY(i, y);
        sAttr.setX(i, Math.sin(elapsed * 2 + i) * 0.045);
      }
      sAttr.needsUpdate = true;

      skyMat.color.copy(dayColor).lerp(nightColor, dayNightMix);
      sunDisc.visible = dayNightMix < 0.7;
      sunDisc.position.y = THREE.MathUtils.lerp(4.6, 2.1, dayNightMix);
      moonDisc.visible = dayNightMix > 0.25;
      moonDisc.position.y = THREE.MathUtils.lerp(2.3, 4.7, dayNightMix);
      starMat.opacity = Math.max(0, (dayNightMix - 0.3) * 1.4);

      lanternBulbMat.emissiveIntensity = THREE.MathUtils.lerp(0.35, 2.6, dayNightMix);
      lanternLight.intensity = THREE.MathUtils.lerp(0.6, 3.8, dayNightMix);
      windowLight.color.copy(dayWinColor).lerp(nightWinColor, dayNightMix);
      windowLight.intensity = THREE.MathUtils.lerp(2.8, 0.7, dayNightMix);
    }

    if (bathroomGroup.visible) {
      showerWaterDrops.visible = isShowering;
      if (isShowering) {
        const dAttr = dropGeo.attributes.position as THREE.BufferAttribute;
        for (let i = 0; i < dropCount; i++) {
          let y = dAttr.getY(i) - 0.085;
          if (y < 0.24) {
            y = 2.9;
            const r = Math.random() * 0.3;
            const a = Math.random() * Math.PI * 2;
            dAttr.setX(i, Math.cos(a) * r);
            dAttr.setZ(i, 0.35 + Math.sin(a) * r);
          }
          dAttr.setY(i, y);
        }
        dAttr.needsUpdate = true;
      }
      waterSurfaceMat.roughness = 0.08 + Math.sin(elapsed * 5) * 0.02;
    }

    if (bedroomGroup.visible) {
      lampLight.intensity = 2.1 + Math.sin(elapsed * 2.2) * 0.15;
    }
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return { group, setRoom, update, dispose };
}
