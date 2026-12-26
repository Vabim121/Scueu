"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import * as THREE from "three";
import { Box, Camera, Focus, Grid3X3, Image as ImageIcon, LoaderCircle, Minus, Pause, Play, Plus, Rotate3D, RotateCcw } from "lucide-react";
import { useInView, useReducedMotion } from "framer-motion";
import { getColor, getProduct } from "@/lib/catalog";
import { useStudio } from "@/store/useStudio";
import { useToast } from "@/components/ui/Toast";
import { GarmentModel } from "./three/GarmentModel";
import { createGarmentTextureSet, disposeTextureSet, type GarmentTextureSet } from "./three/garment-textures";

type CameraCommand = { type: "reset" | "zoom-in" | "zoom-out"; id: number };

function hashSource(value: string) {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function CameraRig({ side, command, autoRotate, reduced }: {
  side: "front" | "back";
  command: CameraCommand;
  autoRotate: boolean;
  reduced: boolean | null;
}) {
  const controls = useRef<OrbitControlsImpl>(null);
  const goal = useRef<THREE.Vector3 | null>(null);
  const previousSide = useRef<"front" | "back" | null>(null);
  const { camera } = useThree();

  useEffect(() => {
    const sideChanged = previousSide.current !== side;
    previousSide.current = side;
    if (sideChanged || command.type === "reset") {
      goal.current = new THREE.Vector3(0, 0.08, side === "front" ? 6.35 : -6.35);
      controls.current?.target.set(0, 0, 0);
      return;
    }
    const factor = command.type === "zoom-in" ? 0.84 : 1.18;
    const next = camera.position.clone().multiplyScalar(factor);
    const distance = Math.max(4.5, Math.min(8.4, next.length()));
    next.normalize().multiplyScalar(distance);
    goal.current = next;
  }, [camera, command, side]);

  useFrame((_, delta) => {
    if (!controls.current) return;
    controls.current.autoRotate = autoRotate && !goal.current && !reduced;
    if (goal.current) {
      const speed = reduced ? 1 : 1 - Math.exp(-delta * 5.5);
      camera.position.lerp(goal.current, speed);
      camera.lookAt(controls.current.target);
      if (camera.position.distanceTo(goal.current) < 0.012 || reduced) {
        camera.position.copy(goal.current);
        goal.current = null;
      }
    }
    controls.current.update();
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      enableDamping={!reduced}
      dampingFactor={0.075}
      rotateSpeed={0.72}
      zoomSpeed={0.72}
      minDistance={4.5}
      maxDistance={8.4}
      minPolarAngle={Math.PI * 0.25}
      maxPolarAngle={Math.PI * 0.75}
      autoRotateSpeed={0.85}
      onStart={() => { goal.current = null; }}
    />
  );
}

function StudioScene({ textures, command, autoRotate, wireframe }: {
  textures?: GarmentTextureSet;
  command: CameraCommand;
  autoRotate: boolean;
  wireframe: boolean;
}) {
  const productId = useStudio((state) => state.productId);
  const colorId = useStudio((state) => state.colorId);
  const side = useStudio((state) => state.side);
  const product = getProduct(productId);
  const color = getColor(productId, colorId);
  const reduced = useReducedMotion();
  return (
    <>
      <ambientLight intensity={0.72} />
      <hemisphereLight args={["#f7f8ff", "#16181d", 0.82]} />
      <directionalLight position={[3.8, 4.8, 5.5]} intensity={2.05} color="#ffffff" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0004} />
      <directionalLight position={[-4.5, 1.5, -3]} intensity={0.95} color="#9bdfff" />
      <spotLight position={[-3, 4, 4]} intensity={22} angle={0.45} penumbra={1} color="#e9ffd0" />
      {textures && <GarmentModel product={product} color={color} textures={textures} wireframe={wireframe} />}
      <mesh position={[0, -1.97, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.1, 1.115, 96]} />
        <meshBasicMaterial color="#B6FF3B" transparent opacity={0.24} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -1.975, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.55, 1.56, 96]} />
        <meshBasicMaterial color="#5AC8FA" transparent opacity={0.1} side={THREE.DoubleSide} />
      </mesh>
      <ContactShadows position={[0, -1.99, 0]} opacity={0.48} scale={7} blur={2.8} far={4.5} color="#000000" />
      <CameraRig side={side} command={command} autoRotate={autoRotate} reduced={reduced} />
    </>
  );
}

export default function Garment3D() {
  const productId = useStudio((state) => state.productId);
  const colorId = useStudio((state) => state.colorId);
  const prints = useStudio((state) => state.prints);
  const assets = useStudio((state) => state.assets);
  const setViewMode = useStudio((state) => state.setViewMode);
  const product = getProduct(productId);
  const color = getColor(productId, colorId);
  const [textures, setTextures] = useState<GarmentTextureSet>();
  const texturesRef = useRef<GarmentTextureSet | undefined>(undefined);
  const generation = useRef(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [retry, setRetry] = useState(0);
  const [autoRotate, setAutoRotate] = useState(false);
  const [wireframe, setWireframe] = useState(false);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const [command, setCommand] = useState<CameraCommand>({ type: "reset", id: 0 });
  const container = useRef<HTMLDivElement>(null);
  const inView = useInView(container, { margin: "180px" });
  const toast = useToast();
  const printKey = useMemo(() => JSON.stringify(prints), [prints]);
  const assetKey = useMemo(() => assets.map((asset) => `${asset.id}:${hashSource(asset.src)}:${asset.width}:${asset.height}`).join("|"), [assets]);

  useEffect(() => {
    const currentGeneration = ++generation.current;
    let active = true;
    const timer = window.setTimeout(() => {
      if (!active) return;
      setLoading(true);
      setError(undefined);
      createGarmentTextureSet(product, color, prints, assets)
        .then((next) => {
          if (!active || currentGeneration !== generation.current) {
            disposeTextureSet(next);
            return;
          }
          disposeTextureSet(texturesRef.current);
          texturesRef.current = next;
          setTextures(next);
          setLoading(false);
        })
        .catch((reason: unknown) => {
          if (!active || currentGeneration !== generation.current) return;
          setError(reason instanceof Error ? reason.message : "Не удалось подготовить 3D-модель");
          setLoading(false);
        });
    }, texturesRef.current ? 70 : 0);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
    // Product/color are derived from these keys; printKey includes every visual transform.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId, colorId, printKey, assetKey, retry]);

  useEffect(() => () => {
    generation.current += 1;
    disposeTextureSet(texturesRef.current);
    texturesRef.current = undefined;
  }, []);

  const issueCommand = (type: CameraCommand["type"]) => setCommand((current) => ({ type, id: current.id + 1 }));
  const downloadSnapshot = () => {
    const canvas = rendererRef.current?.domElement;
    if (!canvas || !textures || loading) return;
    try {
      canvas.toBlob((blob) => {
        if (!blob) {
          toast({ kind: "error", message: "Не удалось сохранить 3D-снимок", detail: "Повторите после обновления текстур или используйте PNG из 2D." });
          return;
        }
        const url = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = `custom-lab-3d-${productId}-${Date.now()}.png`;
        anchor.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 2000);
        toast({ kind: "success", message: "3D-ракурс сохранён в PNG" });
      }, "image/png");
    } catch {
      toast({ kind: "error", message: "Браузер заблокировал экспорт WebGL-кадра" });
    }
  };

  if (error) return (
    <div className="grid aspect-[4/5] place-items-center rounded-[20px] border border-line bg-[radial-gradient(circle_at_50%_35%,#252a2e,#101215_70%)] p-8 text-center">
      <div className="max-w-sm"><Rotate3D className="mx-auto size-8 text-sky" /><p className="mt-4 text-sm font-semibold">3D временно недоступно</p><p className="mt-2 text-xs leading-5 text-muted">{error}. Макет и все слои сохранены — можно продолжить в 2D.</p><div className="mt-5 flex flex-wrap justify-center gap-2"><button onClick={() => setRetry((value) => value + 1)} className="flex min-h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-xs font-semibold"><RotateCcw className="size-3.5" />Повторить</button><button onClick={() => setViewMode("2d")} className="flex min-h-10 items-center gap-2 rounded-full bg-lime px-4 text-xs font-semibold text-graphite"><ImageIcon className="size-3.5" />Открыть 2D</button></div></div>
    </div>
  );

  return (
    <div ref={container} className="relative aspect-[4/5] min-w-0 w-full overflow-hidden rounded-[20px] border border-line bg-[radial-gradient(circle_at_48%_32%,#2b3035_0%,#171a1e_44%,#0c0e11_100%)]">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-25" />
      <div className="pointer-events-none absolute left-1/2 top-[16%] size-64 -translate-x-1/2 rounded-full bg-lime/[0.035] blur-[70px]" />
      {!textures && <div className="absolute inset-0 z-20 grid place-items-center bg-panel/80 backdrop-blur-sm"><div className="text-center"><span className="mx-auto grid size-14 place-items-center rounded-2xl border border-lime/20 bg-lime/[0.06]"><Box className="size-6 animate-pulse text-lime" /></span><p className="mt-4 text-xs font-semibold">Собираем объёмную модель</p><p className="mt-1.5 flex items-center justify-center gap-1.5 text-[10px] text-muted"><LoaderCircle className="size-3 animate-spin" />Текстуры, складки и UV-развёртка</p></div></div>}
      <Canvas
        shadows
        dpr={[1, 1.65]}
        frameloop={inView ? "always" : "never"}
        camera={{ position: [0, 0.08, 6.35], fov: 38, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: true }}
        onCreated={({ gl }) => {
          rendererRef.current = gl;
          gl.outputColorSpace = THREE.SRGBColorSpace;
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 0.96;
          gl.domElement.addEventListener("webglcontextlost", (event) => {
            event.preventDefault();
            setError("Браузер потерял WebGL-контекст");
          });
        }}
        fallback={<div className="grid h-full place-items-center p-6 text-center text-xs text-muted">WebGL недоступен. Переключитесь на 2D-превью.</div>}
      >
        <StudioScene textures={textures} command={command} autoRotate={autoRotate} wireframe={wireframe} />
      </Canvas>

      <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-2 rounded-full border border-white/15 bg-black/45 px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-white/80 backdrop-blur-md"><span className="size-1.5 rounded-full bg-lime shadow-[0_0_8px_#b6ff3b]" />True 3D · mesh 360°</div>
      <div className="pointer-events-none absolute right-3 top-3 rounded-full border border-white/10 bg-black/35 px-2.5 py-1.5 text-[9px] text-white/55 backdrop-blur-md">{prints.length} {prints.length === 1 ? "слой" : "слоёв"} · live</div>

      {loading && textures && <div className="pointer-events-none absolute left-1/2 top-14 flex -translate-x-1/2 items-center gap-1.5 rounded-full border border-white/10 bg-black/50 px-3 py-1.5 text-[9px] text-white/70 backdrop-blur-md"><LoaderCircle className="size-3 animate-spin text-lime" />Синхронизируем принты</div>}

      <div className="absolute bottom-3 left-3 flex items-center gap-1.5">
        <button onClick={() => setAutoRotate((value) => !value)} className="flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-black/55 px-3 text-[10px] font-semibold text-white backdrop-blur-md transition hover:border-lime/40 hover:bg-black/75" aria-label={autoRotate ? "Остановить автовращение" : "Включить автовращение"}>{autoRotate ? <Pause className="size-3.5" /> : <Play className="size-3.5" />}<span className="hidden min-[360px]:inline">{autoRotate ? "Пауза" : "360°"}</span></button>
        <button onClick={() => issueCommand("reset")} className="hidden size-9 place-items-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition hover:border-sky/40 min-[430px]:grid" aria-label="Сбросить ракурс"><Focus className="size-3.5" /></button>
        <button onClick={() => setWireframe((value) => !value)} className={`grid size-9 place-items-center rounded-full border backdrop-blur-md transition ${wireframe ? "border-lime/60 bg-lime text-graphite" : "border-white/15 bg-black/55 text-white hover:border-lime/40"}`} aria-label={wireframe ? "Показать материал" : "Показать 3D-сетку"} aria-pressed={wireframe}><Grid3X3 className="size-3.5" /></button>
        <button onClick={downloadSnapshot} disabled={!textures || loading} className="hidden size-9 place-items-center rounded-full border border-white/15 bg-black/55 text-white backdrop-blur-md transition hover:border-sky/40 disabled:opacity-30 min-[430px]:grid" aria-label="Скачать 3D-снимок PNG"><Camera className="size-3.5" /></button>
      </div>
      <div className="absolute bottom-3 right-3 flex items-center rounded-full border border-white/15 bg-black/55 p-0.5 text-white backdrop-blur-md">
        <button onClick={() => issueCommand("zoom-out")} className="grid size-8 place-items-center rounded-full transition hover:bg-white/10" aria-label="Отдалить модель"><Minus className="size-3.5" /></button>
        <button onClick={() => issueCommand("reset")} className="grid size-8 place-items-center rounded-full transition hover:bg-white/10" aria-label="Вернуть масштаб"><RotateCcw className="size-3" /></button>
        <button onClick={() => issueCommand("zoom-in")} className="grid size-8 place-items-center rounded-full transition hover:bg-white/10" aria-label="Приблизить модель"><Plus className="size-3.5" /></button>
      </div>
      <p className="pointer-events-none absolute bottom-14 left-1/2 hidden -translate-x-1/2 whitespace-nowrap text-[9px] text-white/40 sm:block">Тяните, чтобы вращать · колёсико для масштаба</p>
    </div>
  );
}
