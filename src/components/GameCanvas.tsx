/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useEffect, useState, useMemo, Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { motion, AnimatePresence } from "motion/react";
import { Heart, Trophy, RefreshCcw, Home, Play, Pause, Award, CheckCircle } from "lucide-react";
import * as THREE from "three";
import { Character, GameSettings, HighScore } from "../types";
import { audio } from "../utils/audio";
import EndingDialogue from "./EndingDialogue";

interface GameCanvasProps {
  selectedChar: Character;
  settings: GameSettings;
  onBackToMenu: () => void;
}

interface Entity3D {
  id: string;
  type: "rice" | "bell" | "heart" | "spike" | "ghost" | "mud" | "mask_item";
  position: [number, number, number];
}

// Simple Loading View
function GameLoadingOverlay() {
  return (
    <div className="absolute inset-0 bg-black flex flex-col items-center justify-center text-center p-4 z-20">
      <div className="w-12 h-12 border-4 border-red-500 border-t-transparent rounded-full animate-spin mb-4" />
      <h3 className="text-xl font-bold font-kanit text-white">กำลังอัญเชิญการผจญภัย 3D...</h3>
      <p className="text-xs text-zinc-500 mt-1">เตรียมความพร้อมหน้ากากผีตาโขนและเส้นทางประเพณีโบราณ</p>
    </div>
  );
}

// Tree model component to decorate the edges of the map
function DecorativeTree({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Trunk */}
      <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.15, 0.25, 1.6, 8]} />
        <meshStandardMaterial color="#5c3a21" roughness={0.9} />
      </mesh>
      {/* Leaves */}
      <mesh position={[0, 2.0, 0]} castShadow>
        <coneGeometry args={[0.8, 1.8, 8]} />
        <meshStandardMaterial color="#14532d" roughness={0.8} flatShading />
      </mesh>
    </group>
  );
}

// Traditional Thai Lantern to illuminate the field
function Lantern({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Post */}
      <mesh position={[0, 1.2, 0]} castShadow>
        <cylinderGeometry args={[0.05, 0.05, 2.4, 6]} />
        <meshStandardMaterial color="#1e293b" metalness={0.7} />
      </mesh>
      {/* Lantern top */}
      <mesh position={[0, 2.4, 0]} castShadow>
        <coneGeometry args={[0.3, 0.4, 6]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.8} />
      </mesh>
      {/* Glowing core */}
      <mesh position={[0, 2.1, 0]}>
        <sphereGeometry args={[0.15, 8, 8]} />
        <meshBasicMaterial color="#f97316" />
      </mesh>
      <pointLight position={[0, 2.1, 0]} color="#fbbf24" intensity={2.0} distance={6} decay={1.5} />
    </group>
  );
}

// 3D Pagoda representing Phra That Si Song Rak landmark
function Pagoda({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {/* Low Base */}
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[4.2, 1.2, 4.2]} />
        <meshStandardMaterial color="#ffffff" roughness={0.6} />
      </mesh>
      {/* Secondary Base */}
      <mesh position={[0, 1.8, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.8, 1.2, 2.8]} />
        <meshStandardMaterial color="#f4f4f5" roughness={0.6} />
      </mesh>
      {/* Main Golden Bell */}
      <mesh position={[0, 3.2, 0]} castShadow>
        <coneGeometry args={[1.5, 2.0, 16]} />
        <meshStandardMaterial color="#fbbf24" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* Golden spire */}
      <mesh position={[0, 4.8, 0]} castShadow>
        <cylinderGeometry args={[0.12, 0.12, 1.5, 8]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.1} />
      </mesh>
      {/* Golden tip orb */}
      <mesh position={[0, 5.6, 0]}>
        <sphereGeometry args={[0.2, 12, 12]} />
        <meshBasicMaterial color="#fbbf24" />
      </mesh>
      <pointLight position={[0, 5.0, 0]} color="#fbbf24" intensity={5.0} distance={15} decay={1.2} />
    </group>
  );
}

// Expanding Ring when punching
function AttackWave({ playerRef, active }: { playerRef: React.RefObject<THREE.Group | null>; active: boolean }) {
  const ringRef = useRef<THREE.Mesh | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (active) {
      setVisible(true);
      if (ringRef.current) {
        ringRef.current.scale.set(0.1, 0.1, 0.1);
      }
      const t = setTimeout(() => setVisible(false), 400);
      return () => clearTimeout(t);
    }
  }, [active]);

  useFrame(() => {
    if (visible && ringRef.current && playerRef.current) {
      ringRef.current.position.copy(playerRef.current.position);
      ringRef.current.position.y = 0.15;
      ringRef.current.scale.addScalar(0.12);
    }
  });

  if (!visible) return null;

  return (
    <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[0.1, 3.0, 32]} />
      <meshBasicMaterial color="#ef4444" transparent opacity={0.4} side={THREE.DoubleSide} />
    </mesh>
  );
}

// Gold Skill circle when dancing
function SkillDome({ playerRef, active }: { playerRef: React.RefObject<THREE.Group | null>; active: boolean }) {
  const domeRef = useRef<THREE.Mesh | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (active) {
      setVisible(true);
      const t = setTimeout(() => setVisible(false), 1000);
      return () => clearTimeout(t);
    }
  }, [active]);

  useFrame((state) => {
    if (visible && domeRef.current && playerRef.current) {
      domeRef.current.position.copy(playerRef.current.position);
      domeRef.current.position.y = 0.15;
      domeRef.current.rotation.z = state.clock.getElapsedTime() * 4;
    }
  });

  if (!visible) return null;

  return (
    <mesh ref={domeRef} rotation={[-Math.PI / 2, 0, 0]}>
      <ringGeometry args={[5.6, 6.0, 64]} />
      <meshBasicMaterial color="#fbbf24" transparent opacity={0.6} side={THREE.DoubleSide} />
    </mesh>
  );
}

// 3D Collectible mesh
interface Collectible3DProps {
  entity: Entity3D;
  playerRef: React.RefObject<THREE.Group | null>;
  isDancing: boolean;
  onCollect: (id: string, type: string) => void;
}

function Collectible3D({ entity, playerRef, isDancing, onCollect }: Collectible3DProps) {
  const meshRef = useRef<THREE.Group | null>(null);
  const collectedRef = useRef(false);

  const maskTexture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(
      "https://res.cloudinary.com/dsucg33fv/image/upload/v1782439981/item_a371ol.png"
    );
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    return tex;
  }, []);

  useFrame((state) => {
    if (collectedRef.current || !meshRef.current) return;

    const pPos = playerRef.current?.position;
    if (pPos) {
      const dist = meshRef.current.position.distanceTo(pPos);
      if (dist < 1.3) {
        collectedRef.current = true;
        onCollect(entity.id, entity.type);
      } else if (isDancing && dist < 6.0) {
        // Magnet effect: attract to player position
        meshRef.current.position.lerp(pPos, 0.12);
      } else {
        // Normal floating and rotation
        meshRef.current.position.y = 0.75 + Math.sin(state.clock.getElapsedTime() * 3 + entity.position[0]) * 0.12;
        meshRef.current.rotation.y += 0.025;
      }
    }
  });

  return (
    <group ref={meshRef} position={entity.position}>
      {entity.type === "mask_item" && (
        <sprite scale={[1.3, 1.3, 1.0]}>
          <spriteMaterial attach="material" map={maskTexture} transparent />
        </sprite>
      )}

      {entity.type === "rice" && (
        <group scale={[0.8, 0.8, 0.8]}>
          {/* Kratip basket bottom cylinder */}
          <mesh castShadow>
            <cylinderGeometry args={[0.3, 0.35, 0.45, 8]} />
            <meshStandardMaterial color="#eab308" roughness={0.8} />
          </mesh>
          {/* Basket top lid */}
          <mesh position={[0, 0.25, 0]} castShadow>
            <cylinderGeometry args={[0.35, 0.35, 0.12, 8]} />
            <meshStandardMaterial color="#854d0e" roughness={0.7} />
          </mesh>
        </group>
      )}

      {entity.type === "bell" && (
        <group scale={[0.9, 0.9, 0.9]}>
          {/* Golden bell body */}
          <mesh castShadow>
            <coneGeometry args={[0.26, 0.55, 12]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.1} />
          </mesh>
          {/* Golden bell loop top */}
          <mesh position={[0, 0.3, 0]}>
            <torusGeometry args={[0.08, 0.03, 8, 16]} />
            <meshStandardMaterial color="#f59e0b" metalness={0.9} roughness={0.1} />
          </mesh>
        </group>
      )}

      {entity.type === "heart" && (
        <group scale={[0.7, 0.7, 0.7]}>
          {/* Elegant 3D heart represent by two spheres and a cone */}
          <mesh position={[-0.15, 0.15, 0]}>
            <sphereGeometry args={[0.18, 12, 12]} />
            <meshStandardMaterial color="#ef4444" roughness={0.3} />
          </mesh>
          <mesh position={[0.15, 0.15, 0]}>
            <sphereGeometry args={[0.18, 12, 12]} />
            <meshStandardMaterial color="#ef4444" roughness={0.3} />
          </mesh>
          <mesh position={[0, -0.05, 0]} rotation={[Math.PI, 0, 0]}>
            <coneGeometry args={[0.25, 0.45, 12]} />
            <meshStandardMaterial color="#ef4444" roughness={0.3} />
          </mesh>
        </group>
      )}
    </group>
  );
}


interface FireballEntity {
  id: string;
  startPos: [number, number, number];
  targetPos: [number, number, number];
  progress: number;
}

interface Fireballs3DProps {
  fireballs: FireballEntity[];
  onFireballExplode: (id: string, targetPos: [number, number, number]) => void;
}

function Fireballs3D({ fireballs, onFireballExplode }: Fireballs3DProps) {
  useFrame((state, delta) => {
    fireballs.forEach((fb) => {
      fb.progress += delta * 0.75; // lands in about 1.3 seconds
      if (fb.progress >= 1.0) {
        onFireballExplode(fb.id, fb.targetPos);
      }
    });
  });

  return (
    <group>
      {fireballs.map((fb) => {
        const progress = Math.min(1.0, fb.progress);
        const currentX = THREE.MathUtils.lerp(fb.startPos[0], fb.targetPos[0], progress);
        const currentZ = THREE.MathUtils.lerp(fb.startPos[2], fb.targetPos[2], progress);
        const currentY = fb.startPos[1] + Math.sin(progress * Math.PI) * 7.0;

        const ringScale = Math.max(0.1, (1.0 - progress) * 3.5);

        return (
          <group key={fb.id}>
            {/* Warning decal on the ground */}
            <mesh position={[fb.targetPos[0], 0.05, fb.targetPos[2]]} rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[ringScale * 0.45, ringScale * 0.45 + 0.1, 32]} />
              <meshBasicMaterial color="#ef4444" transparent opacity={0.65 + Math.sin(progress * 15) * 0.25} />
            </mesh>
            <mesh position={[fb.targetPos[0], 0.05, fb.targetPos[2]]} rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.3, 16]} />
              <meshBasicMaterial color="#ef4444" transparent opacity={0.3} />
            </mesh>

            {/* Glowing fireball sphere */}
            <mesh position={[currentX, currentY, currentZ]}>
              <sphereGeometry args={[0.42, 16, 16]} />
              <meshBasicMaterial color="#fb923c" />
            </mesh>
            <pointLight position={[currentX, currentY, currentZ]} color="#ef4444" intensity={2.2} distance={6} />
          </group>
        );
      })}
    </group>
  );
}

interface Boss3DProps {
  playerRef: React.RefObject<THREE.Group | null>;
  isAttacking: boolean;
  bossHp: number;
  setBossHp: React.Dispatch<React.SetStateAction<number>>;
  setBossDefeated: React.Dispatch<React.SetStateAction<boolean>>;
  onShootFireball: (startPos: [number, number, number], targetPos: [number, number, number]) => void;
  bossPosition: [number, number, number];
  setBossPosition: React.Dispatch<React.SetStateAction<[number, number, number]>>;
}

function Boss3D({
  playerRef,
  isAttacking,
  bossHp,
  setBossHp,
  setBossDefeated,
  onShootFireball,
  bossPosition,
  setBossPosition,
}: Boss3DProps) {
  const groupRef = useRef<THREE.Group | null>(null);
  const spriteRef = useRef<THREE.Sprite | null>(null);
  const spriteMaterialRef = useRef<THREE.SpriteMaterial | null>(null);

  const [statePattern, setStatePattern] = useState<"IDLE" | "DASH" | "PREPARE" | "SHOOT">("IDLE");
  const stateTimerRef = useRef<number>(0);
  const targetPosRef = useRef<THREE.Vector3>(new THREE.Vector3(bossPosition[0], bossPosition[1], bossPosition[2]));
  const startPosRef = useRef<THREE.Vector3>(new THREE.Vector3(bossPosition[0], bossPosition[1], bossPosition[2]));
  const [facingLeft, setFacingLeft] = useState<boolean>(true);
  const lastDamageTimeRef = useRef<number>(0);
  const [isDying, setIsDying] = useState<boolean>(false);
  const dyingTimeRef = useRef<number>(0);

  const bossTexture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(
      "https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/boss_pblkge.png"
    );
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.repeat.set(1 / 2, 1 / 2);
    return tex;
  }, []);

  const clonedTexture = useMemo(() => {
    const tex = bossTexture.clone();
    tex.needsUpdate = true;
    return tex;
  }, [bossTexture]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const pPos = playerRef.current?.position;
    const now = state.clock.getElapsedTime();

    // Check hit by player
    if (!isDying && pPos) {
      const dist = groupRef.current.position.distanceTo(pPos);
      if (isAttacking && dist < 3.8 && now - lastDamageTimeRef.current > 0.6) {
        lastDamageTimeRef.current = now;
        audio.playClick();
        
        setBossHp((prev) => {
          const next = Math.max(0, prev - 1);
          if (next <= 0) {
            setIsDying(true);
            dyingTimeRef.current = 0;
          }
          return next;
        });
      }
    }

    // Death logic
    if (isDying) {
      dyingTimeRef.current += delta;
      groupRef.current.position.y += delta * 6.0;
      groupRef.current.rotation.z += delta * 12.0;

      if (spriteMaterialRef.current) {
        const isFlash = Math.floor(now * 30) % 2 === 0;
        spriteMaterialRef.current.color.set(isFlash ? "#ffffff" : "#ef4444");
        spriteMaterialRef.current.opacity = Math.max(0, 1.0 - dyingTimeRef.current);
      }

      if (dyingTimeRef.current >= 1.2) {
        setBossDefeated(true);
      }
      return;
    }

    // Direction facing
    if (pPos) {
      setFacingLeft(pPos.x < groupRef.current.position.x);
    }

    // State pattern sequence
    stateTimerRef.current += delta;
    let row = 0;

    if (statePattern === "IDLE") {
      row = 0;
      groupRef.current.position.y = 2.4 + Math.sin(now * 3.0) * 0.2;
      setBossPosition([groupRef.current.position.x, groupRef.current.position.y, groupRef.current.position.z]);

      if (stateTimerRef.current > 2.5) {
        setStatePattern("DASH");
        stateTimerRef.current = 0;
        startPosRef.current.copy(groupRef.current.position);

        if (pPos) {
          const angle = Math.random() * Math.PI * 2;
          const range = 5.0 + Math.random() * 8.0;
          const targetX = Math.max(-18.0, Math.min(18.0, pPos.x + Math.cos(angle) * range));
          const targetZ = Math.max(-18.0, Math.min(18.0, pPos.z + Math.sin(angle) * range));
          targetPosRef.current.set(targetX, 2.4, targetZ);
        }
      }
    } else if (statePattern === "DASH") {
      row = 0;
      const progress = Math.min(1.0, stateTimerRef.current / 1.2);
      groupRef.current.position.lerpVectors(startPosRef.current, targetPosRef.current, progress);
      groupRef.current.position.y = 2.4 + Math.sin(now * 4) * 0.1;
      setBossPosition([groupRef.current.position.x, groupRef.current.position.y, groupRef.current.position.z]);

      if (stateTimerRef.current > 1.2) {
        setStatePattern("PREPARE");
        stateTimerRef.current = 0;
      }
    } else if (statePattern === "PREPARE") {
      row = 1;
      const pulse = 1.35 + Math.sin(stateTimerRef.current * 16.0) * 0.25;
      groupRef.current.scale.set(pulse * 2.8, (2.7 - pulse) * 2.8, 1.0);

      if (stateTimerRef.current > 1.8) {
        setStatePattern("SHOOT");
        stateTimerRef.current = 0;

        if (pPos) {
          // Launch 3 consecutive fireballs with offsets
          for (let i = 0; i < 3; i++) {
            const delayOffset = i * 0.25;
            setTimeout(() => {
              if (playerRef.current && groupRef.current) {
                const freshPPos = playerRef.current.position;
                const offsetX = (Math.random() - 0.5) * 4.0;
                const offsetZ = (Math.random() - 0.5) * 4.0;
                onShootFireball(
                  [groupRef.current.position.x, groupRef.current.position.y, groupRef.current.position.z],
                  [freshPPos.x + offsetX, 0.0, freshPPos.z + offsetZ]
                );
              }
            }, delayOffset * 1000);
          }
        }
      }
    } else if (statePattern === "SHOOT") {
      row = 1;
      groupRef.current.scale.set(2.8, 2.8, 1.0);

      if (stateTimerRef.current > 0.6) {
        setStatePattern("IDLE");
        stateTimerRef.current = 0;
      }
    }

    if (spriteMaterialRef.current) {
      const isRecentlyHit = now - lastDamageTimeRef.current < 0.4;
      if (isRecentlyHit) {
        const hitFlash = Math.floor(now * 25) % 2 === 0;
        spriteMaterialRef.current.color.set(hitFlash ? "#ff3333" : "#ffffff");
      } else {
        spriteMaterialRef.current.color.set("#ffffff");
      }
      spriteMaterialRef.current.opacity = 1.0;
    }

    const frameIndex = Math.floor(now * 6) % 2;
    clonedTexture.offset.x = frameIndex / 2;
    clonedTexture.offset.y = (1 - row) / 2;
  });

  return (
    <group ref={groupRef} position={bossPosition} scale={[2.8, 2.8, 1.0]}>
      <sprite ref={spriteRef} scale={[facingLeft ? 1.0 : -1.0, 1.0, 1.0]}>
        <spriteMaterial ref={spriteMaterialRef} attach="material" map={clonedTexture} transparent />
      </sprite>
    </group>
  );
}

interface WarpGate3DProps {
  playerRef: React.RefObject<THREE.Group | null>;
  onEnter: () => void;
}

function WarpGate3D({ playerRef, onEnter }: WarpGate3DProps) {
  const groupRef = useRef<THREE.Group | null>(null);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y += 0.04;
    groupRef.current.rotation.x = Math.sin(state.clock.getElapsedTime() * 2) * 0.15;

    const pPos = playerRef.current?.position;
    if (pPos) {
      const dist = groupRef.current.position.distanceTo(pPos);
      if (dist < 1.3) {
        onEnter();
      }
    }
  });

  return (
    <group ref={groupRef} position={[0, 0.45, 0]}>
      <mesh castShadow receiveShadow>
        <torusGeometry args={[1.2, 0.18, 16, 100]} />
        <meshStandardMaterial color="#22d3ee" emissive="#22d3ee" emissiveIntensity={3.0} roughness={0.1} />
      </mesh>
      <pointLight color="#22d3ee" intensity={4.5} distance={7} />
    </group>
  );
}

// Interactive squashing grass component
interface InteractiveGrassProps {
  position: [number, number, number];
  playerRef: React.RefObject<THREE.Group | null>;
}

function InteractiveGrass3D({ position, playerRef }: InteractiveGrassProps) {
  const groupRef = useRef<THREE.Group | null>(null);

  // Load the grass texture
  const grassTexture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(
      "https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/grass_2_kjkske.png"
    );
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    return tex;
  }, []);

  useFrame((state) => {
    if (!groupRef.current) return;
    const pPos = playerRef.current?.position;
    if (pPos) {
      const dist = groupRef.current.position.distanceTo(pPos);
      
      // Target Y scale: squashed (0.15) if stepped on, 1.3 normally
      const isSteppedOn = dist < 1.15;
      const targetScaleY = isSteppedOn ? 0.15 : 1.3;
      const targetScaleXZ = isSteppedOn ? 1.6 : 1.3; // widen slightly when squashed!

      // Smoothly interpolate the scale
      groupRef.current.scale.y += (targetScaleY - groupRef.current.scale.y) * 0.15;
      groupRef.current.scale.x += (targetScaleXZ - groupRef.current.scale.x) * 0.15;
      groupRef.current.scale.z += (targetScaleXZ - groupRef.current.scale.z) * 0.15;
    }
  });

  return (
    <group ref={groupRef} position={position} scale={[1.3, 1.3, 1.3]}>
      <sprite position={[0, 0.45, 0]}>
        <spriteMaterial attach="material" map={grassTexture} transparent />
      </sprite>
    </group>
  );
}

// 3D Obstacle component
interface Obstacle3DProps {
  entity: Entity3D;
  playerRef: React.RefObject<THREE.Group | null>;
  isAttacking: boolean;
  onHit: (id: string, type: string) => void;
  onDefeat: (id: string, scoreBonus: number) => void;
}

function Obstacle3D({ entity, playerRef, isAttacking, onHit, onDefeat }: Obstacle3DProps) {
  const meshRef = useRef<THREE.Group | null>(null);
  const spriteRef = useRef<THREE.Sprite | null>(null);
  const spriteMaterialRef = useRef<THREE.SpriteMaterial | null>(null);
  const defeatedRef = useRef(false);

  // Health and action states
  const [hp, setHp] = useState<number>(2);
  const [isDying, setIsDying] = useState<boolean>(false);
  const [facingLeft, setFacingLeft] = useState<boolean>(true);

  const lastHitTimeRef = useRef<number>(0);
  const knockbackDirRef = useRef<THREE.Vector3>(new THREE.Vector3());
  const knockbackTimeRef = useRef<number>(0);
  const dyingTimeRef = useRef<number>(0);

  // Load the multi-frame enemy sprite sheet
  const enemyTexture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(
      "https://res.cloudinary.com/dsucg33fv/image/upload/v1782439979/enemy_mp1zhh.png"
    );
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.repeat.set(1 / 4, 1 / 2); // 4 columns, 2 rows
    return tex;
  }, []);

  // Clone texture to allow independent sprite offsets per enemy on the map
  const clonedTexture = useMemo(() => {
    const tex = enemyTexture.clone();
    tex.needsUpdate = true;
    return tex;
  }, [enemyTexture]);

  useFrame((state) => {
    if (defeatedRef.current || !meshRef.current) return;

    const pPos = playerRef.current?.position;
    if (pPos) {
      const dist = meshRef.current.position.distanceTo(pPos);

      // Hit Check: Player gets hit if extremely close and ghost is alive & active
      if (!isDying && knockbackTimeRef.current <= 0 && dist < 1.1) {
        onHit(entity.id, entity.type);
      }

      // Attack check: Player hits ghost or spikes
      const now = state.clock.getElapsedTime();
      if (!isDying && isAttacking && dist < 3.0 && (entity.type === "ghost" || entity.type === "spike")) {
        if (entity.type === "spike") {
          defeatedRef.current = true;
          onDefeat(entity.id, 50);
        } else if (entity.type === "ghost" && now - lastHitTimeRef.current > 0.6) {
          lastHitTimeRef.current = now;
          audio.playClick(); // play feedback click

          // Vector pointing from player to ghost for knockback
          const kDir = new THREE.Vector3().subVectors(meshRef.current.position, pPos);
          kDir.y = 0;
          kDir.normalize();
          knockbackDirRef.current.copy(kDir);

          if (hp > 1) {
            // First hit: Knockback
            setHp(1);
            knockbackTimeRef.current = 0.45; // knockback duration in seconds
          } else {
            // Second hit: Fly out/flash white rapid fade out
            setHp(0);
            setIsDying(true);
            dyingTimeRef.current = 0;
          }
        }
      }

      // Enemy specific behaviors & animations
      if (entity.type === "ghost") {
        let isMoving = false;

        if (isDying) {
          // FLYING OUT AND ROTATING RAPIDLY
          const dt = state.clock.getDelta();
          dyingTimeRef.current += dt;
          meshRef.current.position.y += 5.5 * dt;
          meshRef.current.position.addScaledVector(knockbackDirRef.current, 6.0 * dt);
          meshRef.current.rotation.z += 15.0 * dt;
          meshRef.current.rotation.y += 10.0 * dt;

          // Rapid White/Red/Transparent flashing effect
          if (spriteMaterialRef.current) {
            const isFlash = Math.floor(state.clock.getElapsedTime() * 30) % 2 === 0;
            spriteMaterialRef.current.color.set(isFlash ? "#ffffff" : "#ef4444");
            spriteMaterialRef.current.opacity = Math.max(0, 1.0 - dyingTimeRef.current);
          }

          if (dyingTimeRef.current >= 1.0) {
            defeatedRef.current = true;
            onDefeat(entity.id, 100);
          }
        } else if (knockbackTimeRef.current > 0) {
          // ACTIVE KNOCKBACK MOTION
          const dt = state.clock.getDelta();
          knockbackTimeRef.current -= dt;
          meshRef.current.position.addScaledVector(knockbackDirRef.current, 10.0 * dt);

          // Keep in boundary play zone
          meshRef.current.position.x = Math.max(-24.0, Math.min(24.0, meshRef.current.position.x));
          meshRef.current.position.z = Math.max(-24.0, Math.min(24.0, meshRef.current.position.z));

          // Flash hit state color
          if (spriteMaterialRef.current) {
            const isFlash = Math.floor(state.clock.getElapsedTime() * 20) % 2 === 0;
            spriteMaterialRef.current.color.set(isFlash ? "#ff3333" : "#ffffff");
          }
        } else {
          // FLOATING MOTION + CHASE PLAYER
          meshRef.current.position.y = 1.0 + Math.sin(state.clock.getElapsedTime() * 4 + entity.position[0]) * 0.15;

          const dir = new THREE.Vector3().subVectors(pPos, meshRef.current.position);
          dir.y = 0; // lock plane height
          const distToPlayer = dir.length();

          if (distToPlayer < 14.0 && distToPlayer > 0.5) {
            dir.normalize();
            const speed = 2.0; // ghost speed
            const dt = state.clock.getDelta();
            meshRef.current.position.addScaledVector(dir, speed * dt);

            // Keep in boundary bounds
            meshRef.current.position.x = Math.max(-24.0, Math.min(24.0, meshRef.current.position.x));
            meshRef.current.position.z = Math.max(-24.0, Math.min(24.0, meshRef.current.position.z));

            isMoving = true;

            // Face direction of player chasing
            if (dir.x < 0) {
              setFacingLeft(true);
            } else if (dir.x > 0) {
              setFacingLeft(false);
            }
          }

          // Cycle Sprite Animation Sheet Frame
          const frameIndex = Math.floor(state.clock.getElapsedTime() * 8) % 4;
          clonedTexture.offset.x = frameIndex / 4;
          clonedTexture.offset.y = isMoving ? 0.0 : 0.5; // Row 1 (y=0.0): Walk, Row 0 (y=0.5): Idle/Stand

          // Attack flashing red if within aggressive reach of player
          if (spriteMaterialRef.current) {
            const isAggressive = distToPlayer < 2.5;
            const shouldFlashRed = isAggressive && (Math.floor(state.clock.getElapsedTime() * 15) % 2 === 0);
            spriteMaterialRef.current.color.set(shouldFlashRed ? "#ff3333" : "#ffffff");
            spriteMaterialRef.current.opacity = 0.95;
          }
        }
      }
    }
  });

  return (
    <group ref={meshRef} position={entity.position}>
      {entity.type === "spike" && (
        <group>
          {/* Rose/Red sharp bamboo cone spikes */}
          <mesh position={[0, 0.4, 0]} castShadow>
            <coneGeometry args={[0.32, 0.8, 8]} />
            <meshStandardMaterial color="#f43f5e" roughness={0.9} />
          </mesh>
          <mesh position={[-0.2, 0.25, 0.1]} castShadow>
            <coneGeometry args={[0.2, 0.5, 8]} />
            <meshStandardMaterial color="#be123c" roughness={0.9} />
          </mesh>
          <mesh position={[0.2, 0.25, -0.1]} castShadow>
            <coneGeometry args={[0.2, 0.5, 8]} />
            <meshStandardMaterial color="#be123c" roughness={0.9} />
          </mesh>
        </group>
      )}

      {entity.type === "mud" && (
        <mesh position={[0, 0.01, 0]} receiveShadow>
          <boxGeometry args={[1.6, 0.03, 1.6]} />
          <meshStandardMaterial color="#78350f" roughness={1.0} />
        </mesh>
      )}

      {entity.type === "ghost" && (
        <group scale={[1.45, 1.45, 1.45]}>
          <sprite
            ref={spriteRef}
            scale={[facingLeft ? 1.05 : -1.05, 1.05, 1.0]}
          >
            <spriteMaterial
              ref={spriteMaterialRef}
              attach="material"
              map={clonedTexture}
              transparent
            />
          </sprite>
        </group>
      )}
    </group>
  );
}

// Smooth Isometric Camera tracking Player
interface CameraFollowProps {
  playerRef: React.RefObject<THREE.Group | null>;
}

function CameraFollow({ playerRef }: CameraFollowProps) {
  useFrame((state) => {
    if (!playerRef.current) return;

    const pPos = playerRef.current.position;
    const targetCamX = pPos.x;
    const targetCamY = pPos.y + 6.5;
    const targetCamZ = pPos.z + 10.5;

    // Smoothly interpolate camera position
    state.camera.position.x += (targetCamX - state.camera.position.x) * 0.08;
    state.camera.position.y += (targetCamY - state.camera.position.y) * 0.08;
    state.camera.position.z += (targetCamZ - state.camera.position.z) * 0.08;

    // Smoothly look at the player
    state.camera.lookAt(new THREE.Vector3(pPos.x, pPos.y + 0.6, pPos.z - 2.0));
  });

  return null;
}

// 3D Player component handling keyboard/sprite sheet logic
interface PlayerProps {
  selectedChar: Character;
  isAttacking: boolean;
  isDancing: boolean;
  invulnerable: boolean;
  playerRef: React.RefObject<THREE.Group | null>;
  keysRef: React.RefObject<{ w: boolean; a: boolean; s: boolean; d: boolean }>;
  entities: Entity3D[];
  onUpdateProgress: (progress: number) => void;
  onSetMoving: (moving: boolean) => void;
  onSetFacingLeft: (facingLeft: boolean) => void;
  onCheckMudSlow: (isSlowed: boolean) => void;
}

function Player({
  selectedChar,
  isAttacking,
  isDancing,
  invulnerable,
  playerRef,
  keysRef,
  entities,
  onUpdateProgress,
  onSetMoving,
  onSetFacingLeft,
  onCheckMudSlow,
}: PlayerProps) {
  const spriteRef = useRef<THREE.Sprite | null>(null);
  const lastProgressRef = useRef(0);
  const facingLeftRef = useRef(false);

  // Load the character sprite sheet
  const texture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(
      "https://res.cloudinary.com/dsucg33fv/image/upload/v1782439981/player_mask_fmn9yv.png"
    );
    tex.minFilter = THREE.NearestFilter;
    tex.magFilter = THREE.NearestFilter;
    tex.repeat.set(1 / 4, 1 / 4);
    return tex;
  }, []);

  useFrame((state) => {
    if (!playerRef.current) return;

    // --- 1. MOVEMENT PHYSICS ---
    let dx = 0;
    let dz = 0;
    const keys = keysRef.current;
    if (keys.w) dz -= 1;
    if (keys.s) dz += 1;
    if (keys.a) dx -= 1;
    if (keys.d) dx += 1;

    // Check if player is on mud for speed modifier
    let isSlowed = false;
    for (const e of entities) {
      if (e.type === "mud") {
        const dist = playerRef.current.position.distanceTo(new THREE.Vector3(...e.position));
        if (dist < 1.1) {
          isSlowed = true;
          break;
        }
      }
    }
    onCheckMudSlow(isSlowed);

    const isMovingNow = dx !== 0 || dz !== 0;
    onSetMoving(isMovingNow);

    if (isMovingNow) {
      const len = Math.sqrt(dx * dx + dz * dz);
      const baseSpeed = selectedChar.id === "blue" ? 6.8 : 5.4;
      const speed = baseSpeed * (isSlowed ? 0.45 : 1.0);
      
      playerRef.current.position.x += (dx / len) * speed * 0.015;
      playerRef.current.position.z += (dz / len) * speed * 0.015;

      // Keep inside bounds
      playerRef.current.position.x = Math.max(-24.0, Math.min(24.0, playerRef.current.position.x));
      playerRef.current.position.z = Math.max(-24.0, Math.min(24.0, playerRef.current.position.z));

      if (dx < 0) {
        facingLeftRef.current = true;
        onSetFacingLeft(true);
      } else if (dx > 0) {
        facingLeftRef.current = false;
        onSetFacingLeft(false);
      }
    }

    // --- 2. PROGRESS TRACKING ---
    // Start at Z = 20, Pagoda at Z = -20. Total length is 40 units.
    const currentProg = Math.max(0, Math.min(100, Math.floor(((20.0 - playerRef.current.position.z) / 40.0) * 100.0)));
    if (currentProg !== lastProgressRef.current) {
      lastProgressRef.current = currentProg;
      onUpdateProgress(currentProg);
    }

    // --- 3. SPRITE ANIMATION AND UV MATRIX UPDATE ---
    const time = state.clock.getElapsedTime();
    let row = 0; // Row 0: Idle
    let speedFPS = 4;

    if (isDancing) {
      row = 3; // Row 3: Dance
      speedFPS = 8;
    } else if (isAttacking) {
      row = 2; // Row 2: Attack
      speedFPS = 11;
    } else if (isMovingNow) {
      row = 1; // Row 1: Walk
      speedFPS = 7;
    }

    const frame = Math.floor(time * speedFPS) % 4;

    // Calculate UV texture coordinates
    texture.offset.x = frame / 4;
    texture.offset.y = (3 - row) / 4;

    // Handle horizontal flipping safely
    if (facingLeftRef.current) {
      texture.repeat.x = -1 / 4;
      texture.offset.x = (frame + 1) / 4;
    } else {
      texture.repeat.x = 1 / 4;
    }

    // --- 4. INVULNERABILITY EFFECT (Blinking) ---
    if (spriteRef.current) {
      if (invulnerable) {
        spriteRef.current.material.opacity = Math.sin(time * 30) > 0 ? 0.3 : 0.8;
      } else {
        spriteRef.current.material.opacity = 1.0;
      }
    }
  });

  return (
    <group ref={playerRef} position={[0, 1.1, 20]}>
      {/* Sprite always facing camera */}
      <sprite ref={spriteRef} scale={[2.2, 2.2, 1.0]}>
        <spriteMaterial attach="material" map={texture} transparent />
      </sprite>
      {/* Light centered on player to highlight actions */}
      <pointLight position={[0, 1.0, 0.5]} color={selectedChar.color} intensity={1.8} distance={5} decay={1.5} />
    </group>
  );
}

export default function GameCanvas({ selectedChar, settings, onBackToMenu }: GameCanvasProps) {
  // Game state
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  const [score, setScore] = useState<number>(0);
  const initialLives = selectedChar.id === "red" ? 4 : 3;
  const [lives, setLives] = useState<number>(initialLives);
  const [maxLives, setMaxLives] = useState<number>(initialLives);
  const [level, setLevel] = useState<number>(1);
  const [distance, setDistance] = useState<number>(0); // 0 to 100%
  const [gameState, setGameState] = useState<"PLAYING" | "PAUSED" | "GAME_OVER" | "VICTORY">("PLAYING");
  const [playerName, setPlayerName] = useState<string>("");
  const [isScoreSaved, setIsScoreSaved] = useState<boolean>(false);

  // States to bridge with Player inside R3F Scene
  const [isAttacking, setIsAttacking] = useState(false);
  const [isDancing, setIsDancing] = useState(false);
  const [isMoving, setIsMoving] = useState(false);
  const [facingLeft, setFacingLeft] = useState(false);
  const [isSlowed, setIsSlowed] = useState(false);
  const [invulnerable, setInvulnerable] = useState(false);

  // 3D Entities on field
  const [entities, setEntities] = useState<Entity3D[]>([]);

  // Boss encounter states
  const [defeatedCount, setDefeatedCount] = useState<number>(0);
  const [bossSpawned, setBossSpawned] = useState<boolean>(false);
  const [bossHp, setBossHp] = useState<number>(10);
  const [bossMaxHp] = useState<number>(10);
  const [bossDefeated, setBossDefeated] = useState<boolean>(false);
  const [fireballs, setFireballs] = useState<FireballEntity[]>([]);
  const [bossPosition, setBossPosition] = useState<[number, number, number]>([0, 2.4, -12]);
  const [warpGateSpawned, setWarpGateSpawned] = useState<boolean>(false);

  // Refs
  const playerRef = useRef<THREE.Group | null>(null);
  const keysRef = useRef({ w: false, a: false, s: false, d: false });
  const attackTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const danceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Generate 3D decorations list (outer border tree positions)
  const trees = useMemo(() => {
    const list: [number, number, number][] = [];
    // Spawn along the outer boundaries (X = -25 or 25, Z = -25 to 25)
    for (let z = -25; z <= 25; z += 5) {
      list.push([-25, 0, z + (Math.random() - 0.5) * 1.5]);
      list.push([25, 0, z + (Math.random() - 0.5) * 1.5]);
    }
    // Back fence border
    for (let x = -20; x <= 20; x += 5) {
      list.push([x + (Math.random() - 0.5) * 1.5, 0, -25]);
    }
    return list;
  }, []);

  const lanterns = useMemo(() => {
    return [
      [-12, 0, 10] as [number, number, number],
      [12, 0, 10] as [number, number, number],
      [-12, 0, -10] as [number, number, number],
      [12, 0, -10] as [number, number, number],
    ];
  }, []);

  // Generate 45 deterministic positions for grass_2 throughout the arena
  const grassPositions = useMemo(() => {
    const list: [number, number, number][] = [];
    for (let i = 0; i < 45; i++) {
      const seedX = Math.sin(i * 987.65) * 22;
      const seedZ = Math.cos(i * 123.45) * 22;
      list.push([seedX, 0.0, seedZ]);
    }
    return list;
  }, []);

  // Map settings controls
  const controls = settings.controls;

  // Initialize level items
  const generateLevelEntities = (lvl: number) => {
    const list: Entity3D[] = [];
    const numRice = 25 + lvl * 5;
    const numBells = 10 + lvl * 3;
    const numHearts = lvl === 1 ? 2 : 3;
    const numSpikes = 8 + lvl * 4;
    const numMud = 8 + lvl * 3;
    const numGhosts = 4 + lvl * 3; // Spawn ghosts on all levels including Level 1, 2, and 3

    const isOverlap = (x: number, z: number, existing: Entity3D[], minDist = 2.5) => {
      // Avoid start/finish positions
      const distToStart = Math.sqrt(x * x + (z - 20) * (z - 20));
      const distToPagoda = Math.sqrt(x * x + (z + 20) * (z + 20));
      if (distToStart < 4.0 || distToPagoda < 4.5) return true;

      for (const e of existing) {
        const dx = x - e.position[0];
        const dz = z - e.position[2];
        if (Math.sqrt(dx * dx + dz * dz) < minDist) return true;
      }
      return false;
    };

    // Spawn Rice
    for (let i = 0; i < numRice; i++) {
      let x = 0, z = 0;
      do {
        x = (Math.random() - 0.5) * 44;
        z = (Math.random() - 0.5) * 36;
      } while (isOverlap(x, z, list));
      list.push({ id: `rice-${i}`, type: "rice", position: [x, 0.75, z] });
    }

    // Spawn Bells
    for (let i = 0; i < numBells; i++) {
      let x = 0, z = 0;
      do {
        x = (Math.random() - 0.5) * 44;
        z = (Math.random() - 0.5) * 36;
      } while (isOverlap(x, z, list));
      list.push({ id: `bell-${i}`, type: "bell", position: [x, 0.75, z] });
    }

    // Spawn Hearts
    for (let i = 0; i < numHearts; i++) {
      let x = 0, z = 0;
      do {
        x = (Math.random() - 0.5) * 44;
        z = (Math.random() - 0.5) * 36;
      } while (isOverlap(x, z, list));
      list.push({ id: `heart-${i}`, type: "heart", position: [x, 0.75, z] });
    }

    // Spawn Spikes
    for (let i = 0; i < numSpikes; i++) {
      let x = 0, z = 0;
      do {
        x = (Math.random() - 0.5) * 44;
        z = (Math.random() - 0.5) * 36;
      } while (isOverlap(x, z, list, 3.5));
      list.push({ id: `spike-${i}`, type: "spike", position: [x, 0.0, z] });
    }

    // Spawn Mud
    for (let i = 0; i < numMud; i++) {
      let x = 0, z = 0;
      do {
        x = (Math.random() - 0.5) * 44;
        z = (Math.random() - 0.5) * 36;
      } while (isOverlap(x, z, list, 3.2));
      list.push({ id: `mud-${i}`, type: "mud", position: [x, 0.0, z] });
    }

    // Spawn Ghosts
    for (let i = 0; i < numGhosts; i++) {
      let x = 0, z = 0;
      do {
        x = (Math.random() - 0.5) * 44;
        z = (Math.random() - 0.5) * 30 - 3; // skew away from start
      } while (isOverlap(x, z, list, 4.0));
      list.push({ id: `ghost-${i}`, type: "ghost", position: [x, 1.0, z] });
    }

    // Spawn Red Mask Items (item.png) to restore power/energy
    const numMaskItems = 4 + lvl * 2;
    for (let i = 0; i < numMaskItems; i++) {
      let x = 0, z = 0;
      do {
        x = (Math.random() - 0.5) * 44;
        z = (Math.random() - 0.5) * 36;
      } while (isOverlap(x, z, list));
      list.push({ id: `mask_item-${i}`, type: "mask_item", position: [x, 0.75, z] });
    }

    setEntities(list);
  };

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.code === "Escape") {
        audio.playClick();
        setGameState((prev) => {
          if (prev === "PLAYING") {
            audio.stopMusic();
            return "PAUSED";
          } else if (prev === "PAUSED") {
            if (settings.musicEnabled) audio.startMusic();
            return "PLAYING";
          }
          return prev;
        });
        return;
      }

      if (gameState !== "PLAYING") return;

      const code = e.code;
      const key = e.key.toLowerCase();

      // Horizontal WASD & Arrow Key Movement mapping
      if (code === "KeyW" || code === "ArrowUp") keysRef.current.w = true;
      if (code === "KeyS" || code === "ArrowDown") keysRef.current.s = true;
      if (code === "KeyA" || code === "ArrowLeft") keysRef.current.a = true;
      if (code === "KeyD" || code === "ArrowRight") keysRef.current.d = true;

      // P Key - punch or attack
      if (key === "p") {
        triggerAttack();
      }

      // O Key - dance to make skill
      if (key === "o") {
        triggerDance();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const code = e.code;
      if (code === "KeyW" || code === "ArrowUp") keysRef.current.w = false;
      if (code === "KeyS" || code === "ArrowDown") keysRef.current.s = false;
      if (code === "KeyA" || code === "ArrowLeft") keysRef.current.a = false;
      if (code === "KeyD" || code === "ArrowRight") keysRef.current.d = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [gameState, isAttacking, isDancing, settings.musicEnabled]);

  // Action methods
  const triggerAttack = () => {
    if (isAttacking || isDancing || gameState !== "PLAYING") return;
    setIsAttacking(true);
    audio.playCollect(); // Attack swift sound

    if (attackTimeoutRef.current) clearTimeout(attackTimeoutRef.current);
    attackTimeoutRef.current = setTimeout(() => {
      setIsAttacking(false);
    }, 400);
  };

  const triggerDance = () => {
    if (isAttacking || isDancing || gameState !== "PLAYING") return;
    setIsDancing(true);
    audio.playLevelUp(); // Skill beautiful chime sound

    if (danceTimeoutRef.current) clearTimeout(danceTimeoutRef.current);
    danceTimeoutRef.current = setTimeout(() => {
      setIsDancing(false);
    }, 1000);
  };

  // Spawn warp gate when boss is defeated
  useEffect(() => {
    if (bossDefeated && !warpGateSpawned) {
      setWarpGateSpawned(true);
      audio.playLevelUp();
    }
  }, [bossDefeated, warpGateSpawned]);

  // Dynamic enemy spawning from all directions every 1-3 seconds
  useEffect(() => {
    if (gameState !== "PLAYING" || bossSpawned || bossDefeated) return;

    const delay = 1200 + Math.random() * 1800; // 1.2 to 3.0 seconds

    const timer = setTimeout(() => {
      const pPos = playerRef.current ? playerRef.current.position : new THREE.Vector3(0, 1.1, 0);
      
      const angle = Math.random() * Math.PI * 2;
      const dist = 12.0 + Math.random() * 6.0;
      const spawnX = Math.max(-23.5, Math.min(23.5, pPos.x + Math.cos(angle) * dist));
      const spawnZ = Math.max(-23.5, Math.min(23.5, pPos.z + Math.sin(angle) * dist));

      setEntities((prev) => {
        const currentGhosts = prev.filter((e) => e.type === "ghost");
        if (currentGhosts.length >= 12) return prev;

        return [
          ...prev,
          {
            id: `spawned-ghost-${Date.now()}-${Math.random()}`,
            type: "ghost",
            position: [spawnX, 1.0, spawnZ],
          },
        ];
      });
    }, delay);

    return () => clearTimeout(timer);
  }, [gameState, entities.length, bossSpawned, bossDefeated]);

  // Initialize first level
  useEffect(() => {
    restartLevel(true);
  }, [selectedChar]);

  const restartLevel = (resetAll = false) => {
    audio.playLevelUp();
    setIsPlaying(true);
    setGameState("PLAYING");
    setIsScoreSaved(false);

    // Reset Boss & Fireballs completely
    setDefeatedCount(0);
    setBossSpawned(false);
    setBossHp(10);
    setBossDefeated(false);
    setFireballs([]);
    setWarpGateSpawned(false);

    if (resetAll) {
      setScore(0);
      setLevel(1);
      generateLevelEntities(1);
    } else {
      generateLevelEntities(level);
    }

    const startingLives = selectedChar.id === "red" ? 4 : 3;
    setLives(startingLives);
    setMaxLives(startingLives);
    setDistance(0);

    // Reset controls refs
    keysRef.current = { w: false, a: false, s: false, d: false };

    if (settings.musicEnabled) {
      audio.startMusic();
    }
  };

  const handleCollect = (id: string, type: string) => {
    audio.playCollect();
    setEntities((prev) => prev.filter((e) => e.id !== id));

    if (type === "rice") {
      setScore((prev) => prev + 15);
    } else if (type === "bell") {
      setScore((prev) => prev + 60);
    } else if (type === "heart") {
      setLives((prev) => Math.min(maxLives, prev + 1));
    } else if (type === "mask_item") {
      setLives((prev) => Math.min(maxLives, prev + 1));
      setScore((prev) => prev + 50);
    }
  };

  const handleHit = (id: string, type: string) => {
    if (invulnerable || gameState !== "PLAYING") return;

    if (type === "mud") {
      // mud slows down the player automatically within Player Component useFrame
      return;
    }

    // Decrement Life
    audio.playHit();
    setLives((prev) => {
      const nextLives = prev - 1;
      if (nextLives <= 0) {
        setGameState("GAME_OVER");
        audio.playGameOver();
      }
      return nextLives;
    });

    // Remove spike to avoid instant multiple hits
    setEntities((prev) => prev.filter((e) => e.id !== id));

    // Trigger briefly flashing invulnerability
    setInvulnerable(true);
    setTimeout(() => {
      setInvulnerable(false);
    }, 1500);
  };

  const handleDefeatObstacle = (id: string, scoreBonus: number) => {
    audio.playLevelUp(); // explosion/shimmer sound
    setEntities((prev) => prev.filter((e) => e.id !== id));
    setScore((prev) => prev + scoreBonus);

    setDefeatedCount((prev) => {
      const next = prev + 1;
      if (next >= 10 && !bossSpawned) {
        setBossSpawned(true);
        setBossHp(10);
        setBossDefeated(false);
        setWarpGateSpawned(false);
        // Clear existing ghosts to focus on the boss battle
        setEntities((existing) => existing.filter((ent) => ent.type !== "ghost"));
      }
      return next;
    });
  };

  const handleUpdateProgress = (progress: number) => {
    // Freeze distance progress if the boss has spawned and is not defeated yet
    if (bossSpawned && !bossDefeated) {
      return;
    }
    setDistance(progress);
    if (progress >= 100 && gameState === "PLAYING") {
      audio.playLevelUp();
      setGameState("VICTORY");
    }
  };

  const nextLevel = () => {
    const nextLvl = level + 1;
    setLevel(nextLvl);
    generateLevelEntities(nextLvl);
    setGameState("PLAYING");
    setDistance(0);

    // Reset Boss & Fireballs completely for next level
    setDefeatedCount(0);
    setBossSpawned(false);
    setBossHp(10);
    setBossDefeated(false);
    setFireballs([]);
    setWarpGateSpawned(false);

    // Reset key states
    keysRef.current = { w: false, a: false, s: false, d: false };
  };

  const saveHighScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!playerName.trim() || isScoreSaved) return;

    const newScore: HighScore = {
      name: playerName.trim(),
      score: score,
      level: level,
      mask: `${selectedChar.name} (${selectedChar.maskType})`,
      date: new Date().toISOString().split("T")[0],
    };

    const saved = localStorage.getItem("dansai_high_scores");
    let scoresList: HighScore[] = saved ? JSON.parse(saved) : [];
    scoresList.push(newScore);
    scoresList.sort((a, b) => b.score - a.score);
    scoresList = scoresList.slice(0, 10);

    localStorage.setItem("dansai_high_scores", JSON.stringify(scoresList));
    setIsScoreSaved(true);
    audio.playLevelUp();
  };

  const saveHighScoreWithName = (name: string) => {
    if (!name.trim() || isScoreSaved) return;

    const newScore: HighScore = {
      name: name.trim(),
      score: score,
      level: level,
      mask: `${selectedChar.name} (${selectedChar.maskType})`,
      date: new Date().toISOString().split("T")[0],
    };

    const saved = localStorage.getItem("dansai_high_scores");
    let scoresList: HighScore[] = saved ? JSON.parse(saved) : [];
    scoresList.push(newScore);
    scoresList.sort((a, b) => b.score - a.score);
    scoresList = scoresList.slice(0, 10);

    localStorage.setItem("dansai_high_scores", JSON.stringify(scoresList));
    setIsScoreSaved(true);
    audio.playLevelUp();
  };

  // Human friendly labels
  const getStageName = (lvl: number): string => {
    switch (lvl) {
      case 1:
        return "ด่าน 1: วัดโพนชัยโบราณ (Wat Phon Chai)";
      case 2:
        return "ด่าน 2: เส้นทางขุนเขาด่านซ้าย (Phu Thok Hills)";
      case 3:
        return "ด่าน 3: พระธาตุศรีสองรักประเสริฐ (Sri Song Rak)";
      default:
        return "ด่านผจญภัยศักดิ์สิทธิ์";
    }
  };

  // Load ground texture with tiled repeating
  const groundTexture = useMemo(() => {
    const loader = new THREE.TextureLoader();
    const tex = loader.load(
      "https://res.cloudinary.com/dsucg33fv/image/upload/v1782439980/ground_d1kjrx.png"
    );
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(22, 22); // Tile repeating nicely
    return tex;
  }, []);

  return (
    <div
      id="game-canvas-screen"
      className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-4 font-sans select-none relative overflow-hidden"
    >
      {/* Background Subtle Lines */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#111_1px,transparent_1px)] bg-[size:50px] opacity-10 pointer-events-none" />

      <div className="w-full max-w-4xl flex flex-col gap-3 relative z-10">
        
        {/* TOP STATUS BAR HUD */}
        <div className="flex flex-wrap justify-between items-center bg-zinc-950/90 border border-zinc-800/85 px-4 py-3 rounded-2xl shadow-xl gap-2">
          
          {/* Level Info & Pagoda Target */}
          <div className="flex items-center gap-2">
            <span className="text-xl">🛕</span>
            <div>
              <h2 className="text-sm font-black text-red-500 tracking-wide font-kanit">
                {getStageName(level)}
              </h2>
              {/* Progress bar to pagoda */}
              <div className="flex items-center gap-1.5 mt-0.5">
                <div className="w-24 md:w-36 h-2 bg-zinc-800 rounded-full overflow-hidden border border-zinc-700/50">
                  <div
                    className="h-full bg-gradient-to-r from-red-600 to-red-400 rounded-full transition-all duration-300"
                    style={{ width: `${distance}%` }}
                  />
                </div>
                <span className="text-[10px] font-mono text-zinc-400 font-bold">
                  {distance}%
                </span>
              </div>
            </div>
          </div>

          {/* Core score and status values */}
          <div className="flex items-center gap-4 md:gap-6">
            
            {/* Lives / HP Representation */}
            <div className="flex flex-col items-center">
              <span className="text-[9px] text-zinc-500 uppercase font-black tracking-wider">พลังชีวิต (HP)</span>
              <div className="flex gap-1 mt-0.5">
                {Array.from({ length: maxLives }).map((_, i) => (
                  <Heart
                    key={i}
                    className={`w-4 h-4 md:w-5 md:h-5 ${
                      i < lives ? "fill-red-500 text-red-500 animate-pulse" : "text-zinc-800"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* Score */}
            <div className="flex flex-col items-end min-w-20">
              <span className="text-[9px] text-zinc-500 uppercase font-black tracking-wider">คะแนนรวม</span>
              <span className="text-lg md:text-xl font-mono font-black text-red-500">
                {score.toLocaleString()}
              </span>
            </div>

            {/* Pause controls */}
            <div className="flex gap-1.5">
              <button
                id="pause-toggle-btn"
                onClick={() => {
                  audio.playClick();
                  if (gameState === "PLAYING") {
                    setGameState("PAUSED");
                    audio.stopMusic();
                  } else if (gameState === "PAUSED") {
                    setGameState("PLAYING");
                    if (settings.musicEnabled) audio.startMusic();
                  }
                }}
                className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors"
              >
                {gameState === "PAUSED" ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>
        </div>

        {/* CANVAS STAGE (React Three Fiber 3D Stage) */}
        <div className="relative w-full aspect-video md:aspect-[2/1] max-h-[420px] bg-zinc-950 border-2 border-red-500/25 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(239,68,68,0.03)]">
          {/* Boss warning overlay */}
          {bossSpawned && !bossDefeated && (
            <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10 w-full max-w-sm px-4">
              <div className="bg-zinc-950/95 border border-red-500/50 p-2.5 rounded-xl shadow-lg shadow-red-950/50 text-center space-y-1">
                <div className="flex justify-between items-center text-xs font-bold font-kanit text-red-500">
                  <span className="animate-pulse">🚨 พญาผีขุนต้น (Loei Boss Ghost)</span>
                  <span className="font-mono">{bossHp} / {bossMaxHp} HP</span>
                </div>
                <div className="w-full h-2.5 bg-zinc-900 rounded-full overflow-hidden border border-zinc-800">
                  <div
                    className="h-full bg-gradient-to-r from-red-600 to-amber-500 transition-all duration-300"
                    style={{ width: `${(bossHp / bossMaxHp) * 100}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* Warp portal helper warning overlay */}
          {warpGateSpawned && (
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 z-10 w-full max-w-sm px-4">
              <div className="bg-cyan-950/95 border border-cyan-400/50 p-2.5 rounded-xl shadow-lg shadow-cyan-950/50 text-center animate-bounce">
                <div className="text-xs font-black font-kanit text-cyan-400">
                  ✨ ประตูมิติปรากฏขึ้นแล้ว! เดินเข้าประตูเพื่อจบเกม ✨
                </div>
              </div>
            </div>
          )}

          <Suspense fallback={<GameLoadingOverlay />}>
            <Canvas shadows camera={{ position: [0, 8, 12], fov: 50 }}>
              {/* Soft sky and ambient lighting */}
              <color attach="background" args={["#030712"]} />
              <fog attach="fog" args={["#030712", 10, 28]} />
              <ambientLight intensity={0.5} />
              
              {/* Sun lamp with shadows */}
              <directionalLight
                position={[15, 20, 10]}
                intensity={1.3}
                castShadow
                shadow-mapSize-width={1024}
                shadow-mapSize-height={1024}
                shadow-camera-far={40}
                shadow-camera-left={-20}
                shadow-camera-right={20}
                shadow-camera-top={20}
                shadow-camera-bottom={-20}
              />

              {/* Point light over the pagoda finish line */}
              <pointLight position={[0, 4.0, -20]} color="#fbbf24" intensity={3.5} distance={20} />

              {/* The Ground Plane 50x50 */}
              <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                <planeGeometry args={[50, 50]} />
                <meshStandardMaterial map={groundTexture} roughness={0.95} />
              </mesh>

              {/* Phra That Pagoda Finish Landmark */}
              <Pagoda position={[0, 0, -20]} />

               {/* Decorative borders (trees and lanterns) */}
              {trees.map((pos, idx) => (
                <DecorativeTree key={`tree-${idx}`} position={pos} />
              ))}

              {lanterns.map((pos, idx) => (
                <Lantern key={`lantern-${idx}`} position={pos} />
              ))}

              {/* Interactive Squashing Grasses */}
              {grassPositions.map((pos, idx) => (
                <InteractiveGrass3D key={`grass-${idx}`} position={pos} playerRef={playerRef} />
              ))}

              {/* Spikes, mud, and ghosts */}
              {entities.map((ent) => (
                <Obstacle3D
                  key={ent.id}
                  entity={ent}
                  playerRef={playerRef}
                  isAttacking={isAttacking}
                  onHit={handleHit}
                  onDefeat={handleDefeatObstacle}
                />
              ))}

              {/* Rice baskets, bells, and hearts */}
              {entities.map((ent) => (
                <Collectible3D
                  key={ent.id}
                  entity={ent}
                  playerRef={playerRef}
                  isDancing={isDancing}
                  onCollect={handleCollect}
                />
              ))}

              {/* Expanding visual action graphics */}
              <AttackWave playerRef={playerRef} active={isAttacking} />
              <SkillDome playerRef={playerRef} active={isDancing} />

              {/* Boss Character, Fireballs & Warp Portal */}
              {bossSpawned && !bossDefeated && (
                <Boss3D
                  playerRef={playerRef}
                  isAttacking={isAttacking}
                  bossHp={bossHp}
                  setBossHp={setBossHp}
                  setBossDefeated={setBossDefeated}
                  bossPosition={bossPosition}
                  setBossPosition={setBossPosition}
                  onShootFireball={(start, target) => {
                    setFireballs((prev) => [
                      ...prev,
                      {
                        id: `fireball-${Date.now()}-${Math.random()}`,
                        startPos: start,
                        targetPos: target,
                        progress: 0.0,
                      },
                    ]);
                  }}
                />
              )}

              <Fireballs3D
                fireballs={fireballs}
                onFireballExplode={(id, target) => {
                  setFireballs((prev) => prev.filter((fb) => fb.id !== id));

                  // Verify if player gets hit by fireball splash
                  const pPos = playerRef.current?.position;
                  if (pPos) {
                    const distToExplosion = Math.sqrt(
                      (pPos.x - target[0]) * (pPos.x - target[0]) +
                      (pPos.z - target[2]) * (pPos.z - target[2])
                    );

                    if (distToExplosion < 1.8 && !invulnerable && gameState === "PLAYING") {
                      audio.playHit();
                      setLives((prev) => {
                        const nextLives = prev - 1;
                        if (nextLives <= 0) {
                          setGameState("GAME_OVER");
                          audio.playGameOver();
                        }
                        return nextLives;
                      });

                      setInvulnerable(true);
                      setTimeout(() => {
                        setInvulnerable(false);
                      }, 1500);
                    }
                  }
                }}
              />

              {warpGateSpawned && (
                <WarpGate3D
                  playerRef={playerRef}
                  onEnter={() => {
                    audio.playLevelUp();
                    setWarpGateSpawned(false);
                    setGameState("VICTORY");
                  }}
                />
              )}

              {/* Player mask sprite */}
              <Player
                selectedChar={selectedChar}
                isAttacking={isAttacking}
                isDancing={isDancing}
                invulnerable={invulnerable}
                playerRef={playerRef}
                keysRef={keysRef}
                entities={entities}
                onUpdateProgress={handleUpdateProgress}
                onSetMoving={setIsMoving}
                onSetFacingLeft={setFacingLeft}
                onCheckMudSlow={setIsSlowed}
              />

              {/* Smooth follow camera */}
              <CameraFollow playerRef={playerRef} />
            </Canvas>
          </Suspense>

          {/* OVERLAY SCREENS (Pause, Game Over, Victory) */}
          <AnimatePresence>
            
            {/* PAUSE SCREEN */}
            {gameState === "PAUSED" && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center text-center p-4"
              >
                <div className="space-y-4">
                  <div className="w-16 h-16 bg-red-500/10 border border-red-500/30 rounded-full flex items-center justify-center mx-auto text-3xl">
                    ⏸️
                  </div>
                  <h3 className="text-3xl font-black text-white font-kanit">พักการเล่นชั่วคราว</h3>
                  <p className="text-sm text-zinc-400">
                    คลิกเพื่อกลับไปกอบกู้บุญใหญ่ในการผจญภัยด่านซ้ายต่อ
                  </p>
                  <div className="flex gap-3 justify-center pt-2">
                    <button
                      id="pause-resume-btn"
                      onClick={() => {
                        audio.playClick();
                        setGameState("PLAYING");
                        if (settings.musicEnabled) audio.startMusic();
                      }}
                      className="bg-gradient-to-r from-red-600 to-red-950 hover:from-red-500 hover:to-red-900 text-white font-extrabold px-6 py-2.5 rounded-xl text-sm transition-all transform hover:scale-[1.03]"
                    >
                      กลับเข้าสู่เกม
                    </button>
                    <button
                      id="pause-exit-btn"
                      onClick={() => {
                        audio.playClick();
                        audio.stopMusic();
                        onBackToMenu();
                      }}
                      className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 px-5 py-2.5 rounded-xl text-sm transition-all"
                    >
                      กลับเมนูหลัก
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* GAME OVER SCREEN */}
            {gameState === "GAME_OVER" && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center"
              >
                <div className="max-w-md space-y-5 bg-zinc-950 border border-red-500/20 p-6 md:p-8 rounded-2xl shadow-2xl shadow-red-950/10">
                  <div className="text-5xl">💀</div>
                  <div className="space-y-1">
                    <h3 className="text-3xl font-black text-red-500 font-kanit uppercase tracking-wider">จบการผจญภัย</h3>
                    <p className="text-xs text-zinc-500">
                      หน้ากากศักดิ์สิทธิ์ของคุณพ่ายแพ้พลังธรรมชาติเสียแล้ว!
                    </p>
                  </div>

                  {/* Score details */}
                  <div className="bg-zinc-900 p-3 rounded-xl border border-zinc-850 flex justify-around text-center">
                    <div>
                      <span className="block text-[10px] text-zinc-500 font-semibold">คะแนนที่ได้</span>
                      <span className="text-xl font-bold font-mono text-red-400">{score}</span>
                    </div>
                    <div>
                      <span className="block text-[10px] text-zinc-500 font-semibold">ด่านที่ไปถึง</span>
                      <span className="text-xl font-bold text-zinc-300">ด่าน {level}</span>
                    </div>
                  </div>

                  {/* Save High Score Form */}
                  {!isScoreSaved ? (
                    <form onSubmit={saveHighScore} className="space-y-2">
                      <label className="block text-left text-xs font-bold text-zinc-400">
                        จารึกนามของท่านในประวัติศาสตร์ผู้ผจญภัยด่านซ้าย:
                      </label>
                      <div className="flex gap-2">
                        <input
                          id="player-name-input"
                          type="text"
                          required
                          maxLength={16}
                          placeholder="ชื่อผู้ผจญภัย..."
                          value={playerName}
                          onChange={(e) => setPlayerName(e.target.value)}
                          className="flex-1 bg-zinc-900 border border-zinc-800 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-red-500"
                        />
                        <button
                          id="submit-score-btn"
                          type="submit"
                          className="bg-red-600 hover:bg-red-500 text-white font-bold text-xs px-4 rounded-xl flex items-center gap-1.5 transition-all"
                        >
                          <Award className="w-3.5 h-3.5" />
                          บันทึกคะแนน
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-xl py-2 px-3 text-xs flex items-center justify-center gap-1.5 font-semibold">
                      <CheckCircle className="w-4 h-4" />
                      บันทึกสถิติลงทำเนียบสำเร็จแล้ว!
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-3 justify-center pt-2">
                    <button
                      id="game-over-retry-btn"
                      onClick={() => restartLevel(true)}
                      className="bg-gradient-to-r from-red-600 to-red-950 hover:from-red-500 hover:to-red-900 text-white font-extrabold px-6 py-2.5 rounded-xl text-sm transition-all transform hover:scale-[1.03] flex items-center gap-1.5"
                    >
                      <RefreshCcw className="w-4 h-4" />
                      เริ่มเล่นใหม่
                    </button>
                    <button
                      id="game-over-exit-btn"
                      onClick={() => {
                        audio.playClick();
                        audio.stopMusic();
                        onBackToMenu();
                      }}
                      className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 px-5 py-2.5 rounded-xl text-sm transition-all flex items-center gap-1.5"
                    >
                      <Home className="w-4 h-4" />
                      กลับเมนูหลัก
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {/* STAGE COMPLETE / FINAL VICTORY SCREEN */}
            {gameState === "VICTORY" && (
              level === 3 ? (
                <EndingDialogue
                  selectedChar={selectedChar}
                  score={score}
                  onBackToMenu={() => {
                    audio.playClick();
                    audio.stopMusic();
                    onBackToMenu();
                  }}
                  saveHighScore={saveHighScoreWithName}
                  isScoreSaved={isScoreSaved}
                />
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 bg-black/95 backdrop-blur-sm flex flex-col items-center justify-center p-6 text-center overflow-y-auto"
                >
                  <div className="max-w-md w-full space-y-4 bg-zinc-950 border-2 border-amber-500/40 p-6 md:p-8 rounded-2xl shadow-2xl shadow-amber-500/10 my-auto">
                    <div className="text-5xl animate-bounce">🏆</div>
                    
                    <div className="space-y-1">
                      <h3 className="text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-amber-400 to-yellow-300 font-kanit">
                        ผ่านด่านสำเร็จ!
                      </h3>
                      <p className="text-xs text-zinc-400">
                        คุณสามารถเดินทางไปถึงองค์เจดีย์และรวบรวมเครื่องบูชาอย่างงดงาม!
                      </p>
                    </div>

                    {/* Stats card */}
                    <div className="bg-zinc-900 p-3.5 rounded-xl border border-zinc-850 flex justify-around text-center">
                      <div>
                        <span className="block text-[10px] text-zinc-500 font-semibold font-kanit">คะแนนสะสม</span>
                        <span className="text-xl font-bold font-mono text-red-400">{score}</span>
                      </div>
                      <div>
                        <span className="block text-[10px] text-zinc-500 font-semibold font-kanit">ผู้พิชิตด่านซ้าย</span>
                        <span className="text-sm font-bold text-zinc-300">{selectedChar.name}</span>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3 justify-center pt-2">
                      <button
                        id="next-level-btn"
                        onClick={nextLevel}
                        className="bg-gradient-to-r from-red-600 to-red-950 hover:from-red-500 hover:to-red-900 text-white font-extrabold px-6 py-2.5 rounded-xl text-sm transition-all transform hover:scale-[1.03] flex items-center gap-1.5 shadow-lg shadow-red-950/20"
                      >
                        เข้าสู่ด่านถัดไป
                      </button>
                      <button
                        id="victory-exit-btn"
                        onClick={() => {
                          audio.playClick();
                          audio.stopMusic();
                          onBackToMenu();
                        }}
                        className="bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 px-5 py-2.5 rounded-xl text-sm transition-all"
                      >
                        กลับเมนูหลัก
                      </button>
                    </div>
                  </div>
                </motion.div>
              )
            )}
          </AnimatePresence>
        </div>

        {/* ON-SCREEN MOB-FRIENDLY CONTROLLER (Hidden on wide desktops, shown on mobile touch layouts) */}
        <div
          id="touch-controller-pad"
          className="md:hidden grid grid-cols-2 gap-4 bg-zinc-950 p-4 rounded-3xl border border-zinc-800/60 mt-1"
        >
          {/* Left: Direction D-pad */}
          <div className="grid grid-cols-3 grid-rows-3 gap-1.5 max-w-[150px] mx-auto select-none">
            <div />
            <button
              id="mob-up-btn"
              onTouchStart={() => { keysRef.current.w = true; }}
              onTouchEnd={() => { keysRef.current.w = false; }}
              onMouseDown={() => { keysRef.current.w = true; }}
              onMouseUp={() => { keysRef.current.w = false; }}
              onMouseLeave={() => { keysRef.current.w = false; }}
              className="bg-zinc-900 border border-zinc-800 active:bg-red-500/20 active:border-red-500 text-white rounded-xl flex items-center justify-center font-bold text-base h-10 w-10 select-none touch-none"
            >
              ▲
            </button>
            <div />
            
            <button
              id="mob-left-btn"
              onTouchStart={() => { keysRef.current.a = true; }}
              onTouchEnd={() => { keysRef.current.a = false; }}
              onMouseDown={() => { keysRef.current.a = true; }}
              onMouseUp={() => { keysRef.current.a = false; }}
              onMouseLeave={() => { keysRef.current.a = false; }}
              className="bg-zinc-900 border border-zinc-800 active:bg-red-500/20 active:border-red-500 text-white rounded-xl flex items-center justify-center font-bold text-base h-10 w-10 select-none touch-none"
            >
              ◀
            </button>
            <div className="bg-zinc-950 rounded-xl h-10 w-10 flex items-center justify-center text-zinc-600 text-[10px] font-bold">
              เดิน
            </div>
            <button
              id="mob-right-btn"
              onTouchStart={() => { keysRef.current.d = true; }}
              onTouchEnd={() => { keysRef.current.d = false; }}
              onMouseDown={() => { keysRef.current.d = true; }}
              onMouseUp={() => { keysRef.current.d = false; }}
              onMouseLeave={() => { keysRef.current.d = false; }}
              className="bg-zinc-900 border border-zinc-800 active:bg-red-500/20 active:border-red-500 text-white rounded-xl flex items-center justify-center font-bold text-base h-10 w-10 select-none touch-none"
            >
              ▶
            </button>
            
            <div />
            <button
              id="mob-down-btn"
              onTouchStart={() => { keysRef.current.s = true; }}
              onTouchEnd={() => { keysRef.current.s = false; }}
              onMouseDown={() => { keysRef.current.s = true; }}
              onMouseUp={() => { keysRef.current.s = false; }}
              onMouseLeave={() => { keysRef.current.s = false; }}
              className="bg-zinc-900 border border-zinc-800 active:bg-red-500/20 active:border-red-500 text-white rounded-xl flex items-center justify-center font-bold text-base h-10 w-10 select-none touch-none"
            >
              ▼
            </button>
            <div />
          </div>

          {/* Right: Action Buttons */}
          <div className="flex flex-col gap-2 justify-center max-w-[150px] mx-auto w-full select-none">
            <button
              id="mob-attack-btn"
              onTouchStart={triggerAttack}
              onMouseDown={triggerAttack}
              className="bg-red-600 text-white active:bg-red-500 font-extrabold rounded-2xl py-2.5 flex items-center justify-center gap-1.5 text-xs select-none touch-none shadow-md shadow-red-950/40"
            >
              <span>🥊 โจมตี (P)</span>
            </button>
            <button
              id="mob-dance-btn"
              onTouchStart={triggerDance}
              onMouseDown={triggerDance}
              className="bg-amber-500 text-black active:bg-amber-400 font-extrabold rounded-2xl py-2.5 flex items-center justify-center gap-1.5 text-xs select-none touch-none shadow-md shadow-amber-950/40"
            >
              <span>💃 เต้นสกิล (O)</span>
            </button>
          </div>
        </div>

        {/* CONTROLS DESKTOP SUGGESTIONS HUD */}
        <div className="hidden md:flex justify-between items-center text-zinc-500 text-xs px-2 font-mono">
          <div className="flex gap-4">
            <span>เคลื่อนที่: <strong className="text-zinc-400 uppercase">W, A, S, D / ARROWS</strong></span>
            <span>ปัดเป่าภูตผี (โจมตี): <strong className="text-zinc-400 uppercase">P</strong></span>
            <span>เต้นเรียกไอเทม (สกิล): <strong className="text-zinc-400 uppercase">O</strong></span>
          </div>
          <span className="text-zinc-600 font-bold">
            {isSlowed ? "⚠️ กำลังลุยโคลน (ความเร็วลดลง!)" : "✨ ก้าวเดินด้วยใจอันศักดิ์สิทธิ์"}
          </span>
        </div>
      </div>
    </div>
  );
}
