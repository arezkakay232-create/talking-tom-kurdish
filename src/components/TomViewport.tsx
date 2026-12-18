import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { kurdishAudio } from '../audio/kurdishAudio';
import { buildHalparkeTroupe } from '../three/halparkeCats';
import { buildKurdishHouse } from '../three/kurdishHouse';
import { buildTalkingTom } from '../three/talkingTomModel';
import {
  CameraPreset,
  FoodId,
  GameScreen,
  HitZone,
  KurdishOutfitId,
  RoomType,
  TomAction,
} from '../types/game';

interface TomViewportProps {
  screen: GameScreen;
  room: RoomType;
  action: TomAction;
  actionStamp: number;
  outfitId: KurdishOutfitId;
  hasJamana: boolean;
  isNight: boolean;
  cameraPreset: CameraPreset;
  cameraPresetStamp: number;
  activeFood: FoodId;
  onHitZone: (zone: HitZone) => void;
}

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number] }> = {
  room: { pos: [0.15, 2.15, 4.95], target: [0, 1.35, -0.35] },
  face: { pos: [0.05, 2.1, 2.35], target: [0, 1.98, 0.35] },
  outfit: { pos: [1.65, 1.55, 3.65], target: [0, 1.15, 0.3] },
};

const SPECIAL_VIEWS: Record<'dance' | 'bathroom' | 'bedroom', { pos: [number, number, number]; target: [number, number, number] }> = {
  dance: { pos: [0.0, 2.3, 6.25], target: [0, 1.25, 0.25] },
  bathroom: { pos: [0.45, 2.1, 4.75], target: [0, 1.32, 0.25] },
  bedroom: { pos: [0.25, 2.25, 4.45], target: [0, 0.92, 0.15] },
};

const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _dayFog = new THREE.Color(0xefe5d6);
const _nightFog = new THREE.Color(0x13192b);
const _bathFog = new THREE.Color(0xdbeafe);
const _bedFog = new THREE.Color(0x141628);
const _dayKey = new THREE.Color(0xfff1d6);
const _nightKey = new THREE.Color(0x93c5fd);

export const TomViewport: React.FC<TomViewportProps> = ({
  screen,
  room,
  action,
  actionStamp,
  outfitId,
  hasJamana,
  isNight,
  cameraPreset,
  cameraPresetStamp,
  activeFood,
  onHitZone,
}) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const stateRef = useRef({
    screen,
    room,
    action,
    actionTimer: 0,
    outfitId,
    hasJamana,
    isNight,
    activeFood,
    onHitZone,
  });

  stateRef.current.screen = screen;
  stateRef.current.room = room;
  stateRef.current.action = action;
  stateRef.current.outfitId = outfitId;
  stateRef.current.hasJamana = hasJamana;
  stateRef.current.isNight = isNight;
  stateRef.current.activeFood = activeFood;
  stateRef.current.onHitZone = onHitZone;

  const tomRigRef = useRef<ReturnType<typeof buildTalkingTom> | null>(null);
  const houseRigRef = useRef<ReturnType<typeof buildKurdishHouse> | null>(null);

  const cameraGoalRef = useRef<{
    active: boolean;
    pos: [number, number, number];
    target: [number, number, number];
  }>({
    active: false,
    pos: CAMERA_PRESETS.room.pos,
    target: CAMERA_PRESETS.room.target,
  });

  useEffect(() => {
    stateRef.current.actionTimer = 0;
  }, [actionStamp]);

  useEffect(() => {
    tomRigRef.current?.setOutfit(outfitId, hasJamana);
  }, [outfitId, hasJamana]);

  useEffect(() => {
    houseRigRef.current?.setRoom(room);
    if (room === 'bathroom') {
      cameraGoalRef.current = { active: true, ...SPECIAL_VIEWS.bathroom };
    } else if (room === 'bedroom') {
      cameraGoalRef.current = { active: true, ...SPECIAL_VIEWS.bedroom };
    } else if (action === 'dance') {
      cameraGoalRef.current = { active: true, ...SPECIAL_VIEWS.dance };
    } else {
      cameraGoalRef.current = { active: true, ...CAMERA_PRESETS[cameraPreset] };
    }
  }, [room, action, cameraPreset, cameraPresetStamp]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = (() => {
      const probe = document.createElement('canvas').getContext('webgl2');
      if (!probe) return true;
      const ext = probe.getExtension('WEBGL_debug_renderer_info');
      const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
      const gpu = String(probe.getParameter(param));
      probe.getExtension('WEBGL_lose_context')?.loseContext();
      return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    })();

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);

    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => setContextLost(false);
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x2a2118);
    const fog = new THREE.FogExp2(0xefe5d6, 0.02);
    scene.fog = fog;

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTex = pmremGenerator.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmremGenerator.dispose();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(44, width / height, 0.1, 60);
    camera.position.set(...CAMERA_PRESETS.room.pos);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.07;
    controls.target.set(...CAMERA_PRESETS.room.target);
    controls.minDistance = 1.9;
    controls.maxDistance = 6.8;
    controls.minPolarAngle = Math.PI * 0.2;
    controls.maxPolarAngle = Math.PI * 0.54;
    controls.minAzimuthAngle = -Math.PI * 0.36;
    controls.maxAzimuthAngle = Math.PI * 0.36;
    controls.enablePan = false;
    controls.update();

    controls.addEventListener('start', () => {
      cameraGoalRef.current.active = false;
    });

    const hemiLight = new THREE.HemisphereLight(0xdbeafe, 0x78553a, 0.85);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 1.85);
    keyLight.position.set(3.4, 5.8, 4.2);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 0.5;
    keyLight.shadow.camera.far = 18;
    keyLight.shadow.camera.left = -5.5;
    keyLight.shadow.camera.right = 5.5;
    keyLight.shadow.camera.top = 5.5;
    keyLight.shadow.camera.bottom = -5.5;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x93c5fd, 0.65);
    rimLight.position.set(-3.5, 4.2, -2.8);
    scene.add(rimLight);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const house = buildKurdishHouse(maxAniso);
    house.setRoom(stateRef.current.room);
    scene.add(house.group);
    houseRigRef.current = house;

    const tom = buildTalkingTom(maxAniso, isSoftwareGl);
    tom.setOutfit(stateRef.current.outfitId, stateRef.current.hasJamana);
    scene.add(tom.root);
    tomRigRef.current = tom;

    const troupe = buildHalparkeTroupe(maxAniso);
    scene.add(troupe.group);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2();
    let downX = 0;
    let downY = 0;

    const onPointerDown = (e: PointerEvent) => {
      downX = e.clientX;
      downY = e.clientY;
    };

    const onPointerUp = (e: PointerEvent) => {
      if (stateRef.current.screen !== 'playing') return;
      const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
      if (dist > 12) return;

      const rect = renderer.domElement.getBoundingClientRect();
      pointerNdc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      raycaster.setFromCamera(pointerNdc, camera);
      const hits = raycaster.intersectObjects(tom.hitTargets, false);
      if (hits.length > 0) {
        const zone = hits[0].object.userData.hitZone as HitZone | undefined;
        if (zone) {
          stateRef.current.onHitZone(zone);
        }
      }
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;
    let dayNightMix = stateRef.current.isNight ? 1 : 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const status = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (status === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const rawDt = clock.getDelta();
      const dt = Math.min(rawDt, 0.05);
      const elapsed = clock.elapsedTime;

      const s = stateRef.current;
      s.actionTimer += dt;

      const targetNight = s.isNight ? 1 : 0;
      dayNightMix = THREE.MathUtils.damp(dayNightMix, targetNight, 3.2, dt);

      if (s.room === 'bathroom') {
        fog.color.lerp(_bathFog, 1 - Math.exp(-5 * dt));
        keyLight.color.lerp(_dayKey, 1 - Math.exp(-5 * dt));
        keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, 1.75, 5, dt);
        hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, 0.95, 5, dt);
      } else if (s.room === 'bedroom') {
        fog.color.lerp(_bedFog, 1 - Math.exp(-5 * dt));
        keyLight.color.lerp(_nightKey, 1 - Math.exp(-5 * dt));
        keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, 0.65, 5, dt);
        hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, 0.42, 5, dt);
      } else {
        fog.color.copy(_dayFog).lerp(_nightFog, dayNightMix);
        keyLight.color.copy(_dayKey).lerp(_nightKey, dayNightMix);
        keyLight.intensity = THREE.MathUtils.lerp(1.9, 0.55, dayNightMix);
        hemiLight.intensity = THREE.MathUtils.lerp(0.88, 0.36, dayNightMix);
      }

      house.update(elapsed, dayNightMix, s.action === 'shower');

      const speechLevel = kurdishAudio.getPlaybackLevel();
      const micLevel = s.action === 'listen' ? kurdishAudio.getMicLevel() : 0;
      tom.update({
        dt,
        elapsed,
        action: s.screen === 'title' ? 'idle' : s.action,
        actionTimer: s.actionTimer,
        speechLevel,
        micLevel,
        activeFood: s.activeFood,
      });

      const isDancing = s.screen === 'playing' && s.room === 'diwan' && s.action === 'dance';
      troupe.update(dt, elapsed, isDancing);

      if (s.screen === 'title') {
        controls.enabled = false;
        _camTargetPos.set(Math.sin(elapsed * 0.35) * 1.4, 2.05, 4.65);
        _camTargetLook.set(0, 1.42, 0.0);
        camera.position.lerp(_camTargetPos, 1 - Math.exp(-3 * dt));
        controls.target.lerp(_camTargetLook, 1 - Math.exp(-3 * dt));
        camera.lookAt(controls.target);
      } else {
        controls.enabled = s.screen === 'playing';
        if (cameraGoalRef.current.active) {
          _camTargetPos.set(...cameraGoalRef.current.pos);
          _camTargetLook.set(...cameraGoalRef.current.target);
          camera.position.lerp(_camTargetPos, 1 - Math.exp(-6 * dt));
          controls.target.lerp(_camTargetLook, 1 - Math.exp(-6 * dt));
          if (camera.position.distanceTo(_camTargetPos) < 0.03) {
            cameraGoalRef.current.active = false;
          }
        }
        controls.update();
      }

      renderer.render(scene, camera);
      if (isSoftwareGl) afterDraw(tick);
      else frameId = requestAnimationFrame(tick);
    }

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', onResize);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      house.dispose();
      tom.dispose();
      troupe.dispose();
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
      tomRigRef.current = null;
      houseRigRef.current = null;
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-stone-950">
      <div ref={mountRef} className="h-full w-full cursor-grab active:cursor-grabbing" />
      {contextLost && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-stone-950/95 p-6 text-center text-stone-100">
          <p className="text-lg font-bold">گرافیکی ٣D وەستا — تکایە چاوەڕێ بکە یان پەڕەکە نوێ بکەرەوە</p>
        </div>
      )}
    </div>
  );
};
