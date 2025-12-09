
import React, { useRef, useState, useLayoutEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Environment, SoftShadows, Text, SpotLight, useHelper, Sparkles } from '@react-three/drei';
import * as THREE from 'three';
import { BinData, WasteItem, BIN_CONFIG } from '../../types';
import { Items } from './Items';

// Constants
const BIN_START_X = 10;
const BIN_SPACING = 4;

// ------------------------------------------------------------------
// Sub-Components
// ------------------------------------------------------------------

const SteamVent = ({ active, color = "#a8a29e" }: { active: boolean, color?: string }) => {
  if (!active) return null;
  return (
    <group position={[0, 4, 0]}>
        {/* Steam rising */}
        <Sparkles 
            count={30} 
            scale={[2, 3, 2]} 
            size={6} 
            speed={0.4} 
            opacity={0.4} 
            color={color}
            noise={0.5}
        />
    </group>
  );
};

const BioHaze = ({ active }: { active: boolean }) => {
    if (!active) return null;
    return (
        <group position={[0, 1, 0]}>
            {/* Low lying dust/flies */}
            <Sparkles 
                count={20} 
                scale={[3, 1.5, 3]} 
                size={2} 
                speed={1} 
                opacity={0.3} 
                color="#84cc16"
                noise={1}
            />
        </group>
    );
}

const BinMesh: React.FC<{ data: BinData, isSelected: boolean, onClick: () => void, truckPresent: boolean }> = ({ data, isSelected, onClick, truckPresent }) => {
  const group = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const ledMat = useRef<THREE.MeshStandardMaterial>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  
  // Determine Status Color & Mode
  let statusColor = '#22c55e'; // Green
  let isCritical = false;
  
  if (data.temperature > 50 || data.gasLevel > 700) {
      statusColor = '#ef4444'; // Red
      isCritical = true;
  } else if (data.fillLevel >= 90) {
      statusColor = '#eab308'; // Yellow
  }

  // Animation Loop
  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;

    // Lid Animation
    if (lid.current) {
        const isTruckCollecting = truckPresent && data.fillLevel >= 90;
        const shouldOpen = data.isProcessing || isTruckCollecting;
        const targetRot = shouldOpen ? -Math.PI / 1.8 : 0;
        lid.current.rotation.x = THREE.MathUtils.lerp(lid.current.rotation.x, targetRot, delta * 8);
    }

    // Pulsing/Flickering LED Animation
    if (ledMat.current && lightRef.current) {
        let intensity = 0;
        if (isCritical) {
            // Chaotic Flicker for Critical
            if (Math.random() > 0.7) {
                intensity = Math.random() * 3 + 1;
            } else {
                intensity = 0.2;
            }
        } else {
            // Smooth Pulse for Normal/Warning
            const speed = data.fillLevel >= 90 ? 6 : 2;
            intensity = 1 + Math.sin(t * speed) * 0.5;
        }
        
        ledMat.current.emissiveIntensity = intensity + 0.5;
        lightRef.current.intensity = 1 + intensity;
    }
  });

  return (
    <group 
        ref={group} 
        position={[BIN_START_X + (data.id * BIN_SPACING), 0, 0]} 
        onClick={(e) => { e.stopPropagation(); onClick(); }}
        onPointerOver={() => document.body.style.cursor = 'pointer'}
        onPointerOut={() => document.body.style.cursor = 'auto'}
    >
      {isSelected && (
         <group>
           <mesh position={[0, 4.8, 0]}>
              <ringGeometry args={[1.2, 1.5, 64]} />
              <meshBasicMaterial color="#d97706" side={THREE.DoubleSide} transparent opacity={0.8} />
              <mesh position={[0,0,0.01]} rotation={[Math.PI/2, 0, 0]}>
                  <cylinderGeometry args={[1.5, 1.5, 0.2, 64, 1, true]} />
                  <meshBasicMaterial color="#fcd34d" transparent opacity={0.2} side={THREE.DoubleSide} />
              </mesh>
           </mesh>
           {/* Glow effect */}
           <pointLight position={[0, 4.8, 0]} color="#d97706" intensity={1.5} distance={8} />
         </group>
      )}

      {/* --- PARTICLE EFFECTS --- */}
      <SteamVent active={data.temperature > 50} />
      <BioHaze active={data.fillLevel > 90 || data.gasLevel > 500} />

      {/* --- INDUSTRIAL BIN GEOMETRY --- */}

      {/* 1. Reinforced Base Platform (Cage Look) */}
      <group position={[0, 0.1, 0]}>
         <mesh castShadow receiveShadow>
            <boxGeometry args={[2.8, 0.2, 2.8]} />
            <meshStandardMaterial color="#1c1917" roughness={0.9} />
         </mesh>
         {/* Cage Wireframe visual */}
         <mesh position={[0, 0.5, 0]}>
             <boxGeometry args={[2.85, 1.0, 2.85]} />
             <meshStandardMaterial color="#44403c" wireframe />
         </mesh>
      </group>

      {/* 2. Lower Body (Grime Layer) */}
      <mesh position={[0, 1.0, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.42, 1.8, 2.42]} />
        <meshPhysicalMaterial 
            color={isCritical ? "#7f1d1d" : "#292524"} 
            roughness={0.85} 
            metalness={0.25} 
            clearcoat={0.3}
            emissive={isCritical ? "#7f1d1d" : undefined}
            emissiveIntensity={isCritical ? 0.3 : 0}
        />
      </mesh>

      {/* 3. Main Upper Body (Painted Metal) */}
      <mesh position={[0, 2.2, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.4, 2.0, 2.4]} />
        <meshPhysicalMaterial 
            color={isCritical ? "#991b1b" : data.fillLevel >= 90 ? "#7c2d12" : "#3f3f46"} 
            roughness={0.4} 
            metalness={0.4} 
            clearcoat={0.6} 
            clearcoatRoughness={0.3}
            emissive={isCritical ? "#991b1b" : data.fillLevel >= 90 ? "#b45309" : undefined}
            emissiveIntensity={isCritical ? 0.4 : data.fillLevel >= 90 ? 0.2 : 0}
        />
      </mesh>

      {/* 4. Side Vents (Industrial Detail) */}
      {[-1.21, 1.21].map((x) => (
          <group key={x} position={[x, 1.5, 0]}>
              {[0, 0.3, 0.6].map(y => (
                  <mesh key={y} position={[0, y, 0]} rotation={[0, 0, Math.PI/2]}>
                      <cylinderGeometry args={[0.05, 0.05, 0.1, 8]} />
                      <meshStandardMaterial color="#000" />
                  </mesh>
              ))}
          </group>
      ))}

      {/* 5. Vertical Corner Reinforcements */}
      {[-1.25, 1.25].map(x => [-1.25, 1.25].map(z => (
          <mesh key={`${x}-${z}`} position={[x, 1.6, z]} castShadow>
              <boxGeometry args={[0.25, 3.2, 0.25]} />
              <meshStandardMaterial color="#171717" metalness={0.8} roughness={0.3} />
          </mesh>
      )))}

      {/* 6. Identification Band (Color Coded) */}
      <mesh position={[0, 2.85, 0]}>
        <boxGeometry args={[2.52, 0.25, 2.52]} />
        <meshStandardMaterial color={data.color} roughness={0.4} metalness={0.1} />
      </mesh>

      {/* 7. Advanced Tech Interface Panel (Front) */}
      <group position={[0, 1.5, 1.25]}>
         {/* Bezel/Housing */}
         <mesh position={[0, 0, 0.05]} castShadow>
             <boxGeometry args={[1.5, 1.6, 0.15]} />
             <meshStandardMaterial color="#111" metalness={0.8} roughness={0.2} />
         </mesh>
         
         {/* Screen Glass */}
         <mesh position={[0, 0.1, 0.13]}>
             <planeGeometry args={[1.3, 1.0]} />
             <meshStandardMaterial color="#050505" metalness={0.9} roughness={0.05} transparent opacity={0.95} />
         </mesh>
         
         {/* Digital Readouts */}
         <Text position={[-0.55, 0.45, 0.14]} fontSize={0.1} color={isCritical ? "#ef4444" : "#888"} anchorX="left" font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hjp-Ek-_EeA.woff">
            UNIT: {data.name.split(' ')[0]}
         </Text>
         <Text position={[0, 0.15, 0.14]} fontSize={0.35} color={statusColor} anchorX="center" anchorY="middle" fontWeight={800}>
            {Math.round(data.fillLevel)}%
         </Text>
         
         {/* Sub-Telemetry */}
         <group position={[-0.55, -0.25, 0.14]}>
             <Text fontSize={0.09} color={data.temperature > 50 ? "#ef4444" : "#a78bfa"} anchorX="left" fontWeight={600}>
                TMP: {data.temperature}°C
             </Text>
         </group>
         <group position={[0.1, -0.25, 0.14]}>
             <Text fontSize={0.09} color={data.gasLevel > 700 ? "#ef4444" : "#60a5fa"} anchorX="left" fontWeight={600}>
                GAS: {data.gasLevel}
             </Text>
         </group>
         
         {/* Status Bar Geometry */}
         <mesh position={[0, -0.55, 0.13]}>
             <planeGeometry args={[1.3, 0.05]} />
             <meshBasicMaterial color="#333" />
         </mesh>
         <mesh position={[(-1.3 + (1.3 * (data.fillLevel/100)))/2 - 0.65, -0.55, 0.14]}>
             <planeGeometry args={[1.3 * (data.fillLevel/100), 0.05]} />
             <meshBasicMaterial color={statusColor} />
         </mesh>
      </group>

      {/* 8. Sensor & Beacon Stalk */}
      <group position={[1.0, 3.1, 1.0]}>
         {/* Stalk Base */}
         <mesh position={[0, 0.2, 0]}>
             <cylinderGeometry args={[0.06, 0.08, 0.4]} />
             <meshStandardMaterial color="#333" metalness={0.5} />
         </mesh>
         {/* Light Housing */}
         <mesh position={[0, 0.45, 0]}>
             <cylinderGeometry args={[0.12, 0.12, 0.15]} />
             <meshStandardMaterial ref={ledMat} color={statusColor} emissive={statusColor} emissiveIntensity={2} toneMapped={false} />
         </mesh>
         {/* Lens Cap */}
         <mesh position={[0, 0.53, 0]}>
             <sphereGeometry args={[0.12, 16, 8, 0, Math.PI * 2, 0, Math.PI/2]} />
             <meshStandardMaterial color={statusColor} transparent opacity={0.5} metalness={0.9} roughness={0.1} />
         </mesh>
         <pointLight ref={lightRef} color={statusColor} distance={4} decay={2} intensity={2} />
      </group>

      {/* 9. Smart Lid Assembly */}
      <group ref={lid} position={[0, 3.1, -1.25]}>
          {/* Hinge Mechanism */}
          <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI/2]}>
              <cylinderGeometry args={[0.15, 0.15, 2.4, 16]} />
              <meshStandardMaterial color="#555" metalness={0.8} />
          </mesh>

          {/* Lid Main Body */}
          <group position={[0, 0.1, 1.25]}>
               {/* Angled Top Cap */}
               <mesh castShadow>
                   <boxGeometry args={[2.6, 0.3, 2.7]} />
                   <meshPhysicalMaterial color="#1c1917" roughness={0.4} metalness={0.6} clearcoat={0.8} />
               </mesh>
               
               {/* Solar Panel Array */}
               <group position={[0, 0.16, 0]}>
                   <mesh rotation={[-Math.PI/2, 0, 0]}>
                       <planeGeometry args={[2.2, 2.0]} />
                       <meshStandardMaterial color="#0f172a" metalness={0.9} roughness={0.2} />
                   </mesh>
                   {/* Solar Grid Lines */}
                   <mesh rotation={[-Math.PI/2, 0, 0]} position={[0, 0.001, 0]}>
                       <planeGeometry args={[2.2, 2.0]} />
                       <meshBasicMaterial color="#38bdf8" wireframe wireframeLinewidth={1} transparent opacity={0.15} />
                   </mesh>
               </group>
          </group>
      </group>

      {/* Floating Label */}
      <Text position={[0, 5.5, 0]} fontSize={0.35} color="white" anchorX="center" anchorY="middle" outlineWidth={0.03} outlineColor="#000" fillOpacity={0.9}>
        {data.name}
      </Text>
    </group>
  );
};

const ConveyorBelt = () => {
    // Overhead conveyor belt at Y=5 with animated texture
    const beltRef = useRef<THREE.Mesh>(null);
    
    useFrame((state, delta) => {
      if (beltRef.current && beltRef.current.material) {
        const mat = beltRef.current.material as THREE.MeshStandardMaterial;
        if (mat.map) {
          mat.map.offset.x -= delta * 0.5; // Animate texture
        }
      }
    });
    
    return (
        <group position={[-5, 5, 0]}>
            <mesh ref={beltRef} receiveShadow rotation={[-Math.PI/2, 0, 0]} position={[10, 0, 0]}>
                <planeGeometry args={[80, 2]} />
                <meshStandardMaterial 
                  color="#44403c" 
                  roughness={0.9}
                  map={(() => {
                    const canvas = document.createElement('canvas');
                    canvas.width = 256;
                    canvas.height = 64;
                    const ctx = canvas.getContext('2d')!;
                    ctx.fillStyle = '#44403c';
                    ctx.fillRect(0, 0, 256, 64);
                    ctx.strokeStyle = '#292524';
                    ctx.lineWidth = 2;
                    for (let i = 0; i < 256; i += 8) {
                      ctx.beginPath();
                      ctx.moveTo(i, 0);
                      ctx.lineTo(i, 64);
                      ctx.stroke();
                    }
                    const texture = new THREE.CanvasTexture(canvas);
                    texture.wrapS = THREE.RepeatWrapping;
                    texture.wrapT = THREE.RepeatWrapping;
                    texture.repeat.set(10, 1);
                    return texture;
                  })()}
                />
            </mesh>
            {/* Extended Legs to floor (Y=0, so height 5, pos y=-2.5) */}
            {[-10, 0, 10, 20, 30, 40].map(x => (
                <mesh key={x} position={[x, -2.5, 0]} castShadow receiveShadow>
                    <boxGeometry args={[0.5, 5, 2.2]} />
                    <meshStandardMaterial color="#1c1917" />
                    {/* Cross bracing visual */}
                    <mesh position={[0, 0, 0]}>
                         <boxGeometry args={[0.6, 0.2, 2.3]} />
                         <meshStandardMaterial color="#333" />
                    </mesh>
                </mesh>
            ))}
        </group>
    )
}

const Scanner = () => {
    // Moved up to match belt height
    return (
        <group position={[5, 6.5, 0]}>
            <mesh castShadow receiveShadow>
                <boxGeometry args={[2, 3, 3]} />
                <meshStandardMaterial color="#78350f" metalness={0.6} roughness={0.4} />
            </mesh>
            <mesh position={[0, -1, 0]}>
                 <boxGeometry args={[1.8, 2, 2.8]} />
                 <meshBasicMaterial color="#d97706" transparent opacity={0.1} />
            </mesh>
            <SpotLight position={[0, 1, 0]} angle={0.5} penumbra={1} intensity={8} color="#d97706" castShadow />
        </group>
    )
}

const TruckModel = ({ targetX, isActive }: { targetX: number, isActive: boolean }) => {
    const group = useRef<THREE.Group>(null);
    const chassis = useRef<THREE.Group>(null);
    const wheels = useRef<(THREE.Object3D | null)[]>([]);
    
    // Starting way off screen
    const START_X = 80;
    const END_X = -80;
    
    const positionX = useRef(START_X);
    const velocityX = useRef(0);
    const state = useRef<'IDLE' | 'TO_BIN' | 'COLLECTING' | 'LEAVING'>('IDLE');
    const prevActive = useRef(isActive);

    useFrame((_state, delta) => {
        if (!group.current) return;
        
        // --- State Transitions ---
        if (isActive && !prevActive.current) {
            state.current = 'TO_BIN';
            positionX.current = START_X; 
            velocityX.current = 0;
            if (chassis.current) chassis.current.rotation.z = 0;
        }
        if (!isActive && prevActive.current && state.current !== 'IDLE') {
            state.current = 'LEAVING';
        }
        prevActive.current = isActive;

        // --- Physics Constants (Tuned for heavier/faster feel) ---
        const ACCEL = 40;     // Fast acceleration
        const BRAKE = 30;     // Strong brakes
        const MAX_SPEED = 40; // Fast top speed
        const STOP_THRESHOLD = 1.0;

        let targetSpeed = 0;

        if (state.current === 'TO_BIN') {
            const dist = positionX.current - targetX;
            if (dist > 25) {
                targetSpeed = -MAX_SPEED; 
            } else if (dist > STOP_THRESHOLD) {
                targetSpeed = -8; // Approach speed
            } else {
                targetSpeed = 0;
                positionX.current = targetX;
                state.current = 'COLLECTING';
            }
        } else if (state.current === 'COLLECTING') {
            targetSpeed = 0;
            // Idle vibration
            if (chassis.current) chassis.current.position.y = Math.sin(_state.clock.elapsedTime * 25) * 0.008;
        } else if (state.current === 'LEAVING') {
            targetSpeed = -MAX_SPEED;
            if (positionX.current < END_X) {
                state.current = 'IDLE';
                positionX.current = START_X;
            }
        } else {
            positionX.current = START_X;
            targetSpeed = 0;
        }

        // --- Physics Update ---
        if (velocityX.current > targetSpeed) {
            velocityX.current -= BRAKE * delta;
            if (velocityX.current < targetSpeed) velocityX.current = targetSpeed;
        } else if (velocityX.current < targetSpeed) {
            velocityX.current += ACCEL * delta;
            if (velocityX.current > targetSpeed) velocityX.current = targetSpeed;
        }

        positionX.current += velocityX.current * delta;
        group.current.position.set(positionX.current, 0.6, 4.5);

        // --- Wheel Rotation ---
        // Radius = 0.6. Circumference = 2*PI*0.6 ~ 3.77
        // We can just rotate based on X position to match ground exactly
        const wheelRot = positionX.current / 0.6;
        wheels.current.forEach(w => {
            if (w) w.rotation.z = wheelRot;
        });

        // --- Suspension Tilt ---
        if (chassis.current) {
            const accel = (targetSpeed - velocityX.current); 
            const targetTilt = accel * 0.002; 
            chassis.current.rotation.z = THREE.MathUtils.lerp(chassis.current.rotation.z, targetTilt, delta * 6);
        }
    });

    const wheelGeo = <cylinderGeometry args={[0.6, 0.6, 0.4, 32]} />;
    const wheelMat = <meshStandardMaterial color="#111" roughness={0.9} />;
    const hubMat = <meshStandardMaterial color="#555" metalness={0.7} roughness={0.3} />;

    return (
        <group ref={group}>
            <group ref={chassis} position={[0, 0.5, 0]}>
                <mesh position={[0, 1, 0]} castShadow>
                    <boxGeometry args={[6.5, 1, 2.5]} />
                    <meshStandardMaterial color="#78350f" roughness={0.5} />
                </mesh>
                <mesh position={[-2.2, 2, 0]} castShadow>
                    <boxGeometry args={[2, 2.8, 2.5]} />
                    <meshStandardMaterial color="#92400e" roughness={0.5} />
                </mesh>
                <mesh position={[-3.21, 2.2, 0]}>
                    <planeGeometry args={[0.1, 1.2]} />
                    <meshStandardMaterial color="#88ccff" metalness={0.9} roughness={0.1} />
                </mesh>
                <mesh position={[1.5, 2.2, 0]} castShadow>
                    <boxGeometry args={[4.2, 2.8, 2.4]} />
                    <meshStandardMaterial color="#3f6212" metalness={0.3} roughness={0.7} />
                    <mesh position={[0, 0, 1.21]}>
                        <planeGeometry args={[3.8, 2]} />
                        <meshStandardMaterial color="#1f2e05" />
                    </mesh>
                </mesh>
                
                {/* Headlights */}
                {[0.8, -0.8].map((z, i) => (
                    <group key={i} position={[-3, 1, z]}>
                        <mesh rotation={[0, -Math.PI/2, 0]}>
                            <coneGeometry args={[0.2, 0.4, 16]} />
                            <meshStandardMaterial color="#ffffcc" emissive="#ffffcc" emissiveIntensity={isActive ? 2 : 0} />
                        </mesh>
                        {isActive && (
                            <SpotLight 
                                position={[0, 0, 0]} target-position={[-10, 0, 0]}
                                angle={0.6} penumbra={0.4} intensity={8} distance={20} color="#ffffcc" castShadow
                            />
                        )}
                    </group>
                ))}
            </group>

            {/* Wheels */}
            {[
                { x: -2.2, z: 1.1 }, { x: -2.2, z: -1.1 },
                { x: 2.5, z: 1.1 }, { x: 2.5, z: -1.1 }
            ].map((pos, i) => (
                <group key={i} position={[pos.x, 0, pos.z]}>
                    <mesh ref={el => wheels.current[i] = el} rotation={[Math.PI/2, 0, 0]}>
                        {wheelGeo} {wheelMat}
                        <mesh position={[0, 0.21, 0]} rotation={[0, 0, Math.PI/2]}>
                            <boxGeometry args={[0.8, 0.1, 0.3]} />
                            {hubMat}
                        </mesh>
                    </mesh>
                </group>
            ))}
        </group>
    )
}

// ------------------------------------------------------------------
// Main Scene
// ------------------------------------------------------------------

interface Scene3DProps {
  bins: BinData[];
  selectedBinId: number | null;
  onBinClick: (id: number) => void;
  items: WasteItem[];
  updateItem: (item: WasteItem) => void;
  truckActive: boolean;
  truckTargetBin: number;
}

export const Scene3D: React.FC<Scene3DProps> = ({ bins, selectedBinId, onBinClick, items, updateItem, truckActive, truckTargetBin }) => {
  return (
    <div className="w-full h-full relative rounded-lg overflow-hidden shadow-2xl bg-gradient-to-br from-stone-950 via-slate-900 to-stone-950">
      <Canvas shadows dpr={[1, 2]} style={{ background: 'linear-gradient(135deg, #0c0a09 0%, #1a1715 50%, #0f0d0a 100%)' }}>
        <PerspectiveCamera makeDefault position={[0, 15, 35]} fov={50} />
        <OrbitControls 
            target={[10, 3, 0]} 
            minPolarAngle={0} 
            maxPolarAngle={Math.PI / 2.2}
            maxDistance={60}
            minDistance={10}
            autoRotate={!selectedBinId}
            autoRotateSpeed={0.5}
        />
        
        <ambientLight intensity={0.3} color="#fefbf3" />
        <directionalLight 
            position={[20, 30, 20]} intensity={1.8} castShadow shadow-mapSize={[2048, 2048]} color="#fffbeb"
            shadow-camera-left={-50}
            shadow-camera-right={50}
            shadow-camera-top={50}
            shadow-camera-bottom={-50}
        />
        {/* Fill light for better depth */}
        <pointLight position={[-20, 10, -20]} intensity={0.4} color="#88ccff" />
        <Environment preset="sunset" blur={0.8} background />
        <fog attach="fog" args={['#0c0a09', 25, 85]} />
        <SoftShadows size={15} samples={15} focus={0} />

        <ConveyorBelt />
        <Scanner />
        
        {bins.map((bin) => (
            <BinMesh 
                key={bin.id} data={bin} 
                isSelected={selectedBinId === bin.id} onClick={() => onBinClick(bin.id)}
                truckPresent={truckActive && truckTargetBin === bin.id}
            />
        ))}

        <Items items={items} updateItem={updateItem} />

        <TruckModel targetX={BIN_START_X + (truckTargetBin * BIN_SPACING)} isActive={truckActive} />
        
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.1, 0]} receiveShadow>
          <planeGeometry args={[200, 200]} />
          <meshStandardMaterial color="#0c0a09" roughness={0.8} />
        </mesh>
      </Canvas>
      
      <div className="absolute top-4 right-4 pointer-events-none">
         {truckActive && (
            <div className="bg-gradient-to-r from-amber-900/95 to-orange-900/95 text-amber-100 px-5 py-3 rounded-lg backdrop-blur border border-amber-500/60 shadow-[0_0_20px_rgba(217,119,6,0.3)] animate-pulse">
                <div className="text-[9px] font-bold tracking-widest text-amber-300">LOGISTICS ACTIVE</div>
                <div className="text-base font-bold mt-1">🚛 COLLECTION IN PROGRESS</div>
                <div className="mt-3 w-48 bg-stone-800 rounded-full h-2 overflow-hidden border border-amber-700/50">
                  <div className="h-full bg-gradient-to-r from-amber-500 via-orange-400 to-amber-500 rounded-full animate-[loading_3s_ease-in-out]" style={{width: '100%'}}></div>
                </div>
            </div>
         )}
      </div>
      
      {/* Keyboard Shortcuts Help */}
      <div className="absolute bottom-4 left-4 bg-gradient-to-br from-black/80 to-stone-900/70 text-stone-300 px-4 py-3 rounded-lg backdrop-blur border border-amber-900/30 text-[9px] font-mono shadow-lg">
        <div className="font-bold text-amber-400 mb-2">CONTROLS</div>
        <div>🖱️ Click & Drag: Rotate</div>
        <div>🔍 Scroll: Zoom</div>
        <div>🎯 Click Bins: Inspect</div>
      </div>
    </div>
  );
};
