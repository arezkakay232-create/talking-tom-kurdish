import * as THREE from 'three';
import { createCatEyeTexture, createCustomFurTexture, createPishtenTexture } from './proceduralTextures';

interface CompanionCatSpec {
  x: number;
  z: number;
  rotY: number;
  phase: number;
  topHex: string;
  bottomHex: string;
  stripeRgba: string;
  coatHex: number;
  sashHex: number;
  trimHex: number;
}

const COMPANION_SPECS: CompanionCatSpec[] = [
  {
    x: -1.12,
    z: 0.12,
    rotY: 0.18,
    phase: 0.2,
    topHex: '#d97706',
    bottomHex: '#f59e0b',
    stripeRgba: 'rgba(124, 45, 18, 0.35)',
    coatHex: 0x991b1b,
    sashHex: 0xfacc15,
    trimHex: 0xfde68a,
  },
  {
    x: 1.12,
    z: 0.12,
    rotY: -0.18,
    phase: 0.2,
    topHex: '#f8fafc',
    bottomHex: '#e2e8f0',
    stripeRgba: 'rgba(148, 163, 184, 0.22)',
    coatHex: 0x1e3a8a,
    sashHex: 0xd97706,
    trimHex: 0xfde047,
  },
  {
    x: -2.18,
    z: 0.42,
    rotY: 0.36,
    phase: 0.4,
    topHex: '#eab308',
    bottomHex: '#fef08a',
    stripeRgba: 'rgba(133, 77, 14, 0.28)',
    coatHex: 0x0f766e,
    sashHex: 0xbe123c,
    trimHex: 0xfef08a,
  },
  {
    x: 2.18,
    z: 0.42,
    rotY: -0.36,
    phase: 0.4,
    topHex: '#1f2937',
    bottomHex: '#374151',
    stripeRgba: 'rgba(248, 250, 252, 0.18)',
    coatHex: 0x4c1d95,
    sashHex: 0x15803d,
    trimHex: 0xfbbf24,
  },
];

export interface HalparkeTroupeRig {
  group: THREE.Group;
  update: (dt: number, elapsed: number, dancing: boolean) => void;
  dispose: () => void;
}

export function buildHalparkeTroupe(maxAniso: number): HalparkeTroupeRig {
  const group = new THREE.Group();
  const disposables: Array<{ dispose: () => void }> = [];
  const track = <T extends { dispose: () => void }>(item: T): T => {
    disposables.push(item);
    return item;
  };

  const sharedEyeTex = track(createCatEyeTexture(maxAniso));
  const eyeMat = track(
    new THREE.MeshPhysicalMaterial({
      map: sharedEyeTex,
      roughness: 0.08,
      clearcoat: 1.0,
    }),
  );
  const creamMat = track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.78 }));
  const pinkMat = track(new THREE.MeshStandardMaterial({ color: 0xf48fb1, roughness: 0.45 }));
  const klashMat = track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.88 }));

  interface DancerRig {
    root: THREE.Group;
    body: THREE.Group;
    head: THREE.Group;
    armL: THREE.Group;
    armR: THREE.Group;
    legL: THREE.Group;
    legR: THREE.Group;
    tail: THREE.Group;
    spec: CompanionCatSpec;
  }

  const dancers: DancerRig[] = [];

  COMPANION_SPECS.forEach((spec) => {
    const catRoot = new THREE.Group();
    catRoot.position.set(spec.x, 0.04, spec.z);
    catRoot.rotation.y = spec.rotY;
    catRoot.scale.setScalar(0.001);
    group.add(catRoot);

    const body = new THREE.Group();
    catRoot.add(body);

    const furTex = track(createCustomFurTexture(maxAniso, spec.topHex, spec.bottomHex, spec.stripeRgba));
    const furMat = track(new THREE.MeshStandardMaterial({ map: furTex, roughness: 0.78 }));
    const coatMat = track(new THREE.MeshStandardMaterial({ color: spec.coatHex, roughness: 0.82 }));
    const sashTex = track(createPishtenTexture(maxAniso, spec.sashHex, spec.trimHex));
    const sashMat = track(new THREE.MeshStandardMaterial({ map: sashTex, roughness: 0.76 }));

    // Legs (Shalwar + Klash)
    const makeLeg = (side: -1 | 1) => {
      const leg = new THREE.Group();
      leg.position.set(side * 0.19, 0.65, 0);
      const pants = new THREE.Mesh(track(new THREE.CylinderGeometry(0.15, 0.11, 0.48, 14)), coatMat);
      pants.position.y = -0.22;
      pants.castShadow = true;
      const shoe = new THREE.Mesh(track(new THREE.SphereGeometry(0.12, 12, 10)), klashMat);
      shoe.scale.set(0.95, 0.65, 1.4);
      shoe.position.set(0, -0.52, 0.05);
      leg.add(pants, shoe);
      return leg;
    };
    const legL = makeLeg(-1);
    const legR = makeLeg(1);
    body.add(legL, legR);

    // Torso (Chogha + Pishtên)
    const torso = new THREE.Mesh(track(new THREE.CylinderGeometry(0.28, 0.32, 0.72, 18)), coatMat);
    torso.scale.set(1.06, 1, 0.86);
    torso.position.y = 0.96;
    torso.castShadow = true;
    body.add(torso);

    const sash = new THREE.Mesh(track(new THREE.CylinderGeometry(0.325, 0.335, 0.2, 18)), sashMat);
    sash.scale.set(1.07, 1, 0.88);
    sash.position.y = 0.82;
    body.add(sash);

    // Arms with Faqiyana cuffs
    const makeArm = (side: -1 | 1) => {
      const arm = new THREE.Group();
      arm.position.set(side * 0.35, 1.24, 0);
      const sleeve = new THREE.Mesh(track(new THREE.CylinderGeometry(0.085, 0.1, 0.38, 12)), coatMat);
      sleeve.position.y = -0.18;
      const cuff = new THREE.Mesh(track(new THREE.ConeGeometry(0.12, 0.26, 12)), creamMat);
      cuff.position.y = -0.36;
      const paw = new THREE.Mesh(track(new THREE.SphereGeometry(0.085, 12, 10)), creamMat);
      paw.position.y = -0.46;
      arm.add(sleeve, cuff, paw);
      return arm;
    };
    const armL = makeArm(-1);
    const armR = makeArm(1);
    body.add(armL, armR);

    // Tail
    const tail = new THREE.Group();
    tail.position.set(0, 0.72, -0.26);
    const tailCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(0.08, 0.15, -0.28),
      new THREE.Vector3(0.2, 0.45, -0.32),
    ]);
    const tailMesh = new THREE.Mesh(track(new THREE.TubeGeometry(tailCurve, 14, 0.055, 8, false)), furMat);
    tail.add(tailMesh);
    body.add(tail);

    // Head
    const head = new THREE.Group();
    head.position.set(0, 1.42, 0.02);
    body.add(head);

    const skull = new THREE.Mesh(track(new THREE.SphereGeometry(0.36, 22, 18)), furMat);
    skull.scale.set(1.1, 0.98, 1.0);
    skull.position.y = 0.28;
    skull.castShadow = true;
    head.add(skull);

    [-1, 1].forEach((side) => {
      const muzzle = new THREE.Mesh(track(new THREE.SphereGeometry(0.11, 12, 10)), creamMat);
      muzzle.position.set(side * 0.08, 0.18, 0.31);
      head.add(muzzle);

      const eye = new THREE.Mesh(track(new THREE.SphereGeometry(0.09, 14, 12)), eyeMat);
      eye.rotation.y = -Math.PI / 2;
      eye.position.set(side * 0.14, 0.32, 0.29);
      head.add(eye);

      const ear = new THREE.Mesh(track(new THREE.ConeGeometry(0.13, 0.28, 14)), furMat);
      ear.position.set(side * 0.24, 0.62, 0);
      ear.rotation.z = side * -0.26;
      head.add(ear);

      const earIn = new THREE.Mesh(track(new THREE.ConeGeometry(0.075, 0.18, 10)), pinkMat);
      earIn.position.set(side * 0.24, 0.6, 0.045);
      earIn.rotation.z = side * -0.26;
      head.add(earIn);
    });

    const nose = new THREE.Mesh(track(new THREE.SphereGeometry(0.05, 12, 10)), pinkMat);
    nose.position.set(0, 0.23, 0.39);
    head.add(nose);

    dancers.push({ root: catRoot, body, head, armL, armR, legL, legR, tail, spec });
  });

  // Celebration Golden Sparkle Particles during Halparke
  const sparkCount = 45;
  const sparkPos = new Float32Array(sparkCount * 3);
  for (let i = 0; i < sparkCount; i++) {
    sparkPos[i * 3] = (Math.random() - 0.5) * 5.2;
    sparkPos[i * 3 + 1] = 0.4 + Math.random() * 2.8;
    sparkPos[i * 3 + 2] = -0.3 + Math.random() * 1.4;
  }
  const sparkGeo = track(new THREE.BufferGeometry());
  sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
  const sparkMat = track(
    new THREE.PointsMaterial({ color: 0xfacc15, size: 0.09, transparent: true, opacity: 0.85 }),
  );
  const sparks = new THREE.Points(sparkGeo, sparkMat);
  sparks.visible = false;
  group.add(sparks);

  let currentPresence = 0;

  const update = (dt: number, elapsed: number, dancing: boolean) => {
    const targetPresence = dancing ? 1 : 0;
    currentPresence = THREE.MathUtils.damp(currentPresence, targetPresence, 8, dt);

    group.visible = currentPresence > 0.02;
    sparks.visible = dancing;

    if (!group.visible) return;

    const beat = elapsed * 8.2;
    dancers.forEach((d) => {
      const s = 0.88 * currentPresence;
      d.root.scale.setScalar(s);

      // Synchronized Halparke shoulder-to-shoulder dance!
      const b = beat + d.spec.phase;
      d.body.position.y = Math.abs(Math.sin(b)) * 0.17;
      d.body.rotation.y = Math.sin(b * 0.5) * 0.22;
      d.body.rotation.z = Math.sin(b * 0.5) * 0.08;
      d.head.rotation.z = -Math.sin(b * 0.5) * 0.14;

      // Linked Halparke raised arms
      d.armL.rotation.z = 1.25 + Math.sin(b) * 0.25;
      d.armR.rotation.z = -1.25 - Math.sin(b) * 0.25;
      d.armL.rotation.x = -0.48;
      d.armR.rotation.x = -0.48;

      // Rhythmic Halparke leg kicks
      d.legL.rotation.x = Math.max(0, Math.sin(b)) * 0.45;
      d.legR.rotation.x = Math.max(0, -Math.sin(b)) * 0.45;
      d.tail.rotation.y = Math.sin(elapsed * 7.5) * 0.35;
    });

    if (dancing) {
      const attr = sparkGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < sparkCount; i++) {
        let y = attr.getY(i) + dt * 0.9;
        if (y > 3.4) y = 0.4;
        attr.setY(i, y);
      }
      attr.needsUpdate = true;
    }
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return { group, update, dispose };
}
