"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";
import type { GarmentColor, Product } from "@/lib/catalog";
import type { GarmentTextureSet } from "./garment-textures";
import { createProceduralGarment } from "./procedural-garments";
import { createGarmentMaterial } from "./garment-material";

export function GarmentModel({ product, color, textures, wireframe }: {
  product: Product;
  color: GarmentColor;
  textures: GarmentTextureSet;
  wireframe: boolean;
}) {
  const group = useRef<THREE.Group>(null);
  const reduced = useReducedMotion();
  const model = useMemo(() => createProceduralGarment(product.id), [product.id]);
  const material = useMemo(() => {
    const next = createGarmentMaterial(color.hex, textures);
    next.wireframe = wireframe;
    return next;
  }, [color.hex, textures, wireframe]);

  useEffect(() => () => {
    model.geometries.forEach((geometry) => geometry.dispose());
  }, [model]);
  useEffect(() => () => material.dispose(), [material]);

  useFrame(({ clock }) => {
    if (!group.current || reduced) return;
    group.current.position.y = Math.sin(clock.elapsedTime * 0.65) * 0.025;
    group.current.rotation.z = Math.sin(clock.elapsedTime * 0.42) * 0.004;
  });

  return (
    <group ref={group} dispose={null} rotation={[0.025, -0.24, 0]} position={[0, -0.02, 0]} scale={model.scale}>
      {model.geometries.map((geometry, index) => (
        <mesh key={`${product.id}-${index}`} geometry={geometry} material={material} castShadow receiveShadow />
      ))}
    </group>
  );
}
