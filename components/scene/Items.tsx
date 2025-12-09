
import React, { useRef } from 'react';
import { WasteItem, ITEM_TYPES } from '../../types';
import { useFrame } from '@react-three/fiber';
import { Sphere, Box, Cylinder, Dodecahedron } from '@react-three/drei';
import * as THREE from 'three';

const CONVEYOR_SPEED = 0.3; // Increased speed
const SCAN_X = 5; 
const BIN_START_X = 10;
const BIN_SPACING = 4;
const BELT_HEIGHT = 5.2; // Height on top of bins

export const Items: React.FC<{ items: WasteItem[], updateItem: (item: WasteItem) => void }> = ({ items, updateItem }) => {
  // Use a map to track dropping state locally for smooth animation
  const dropStates = useRef<Map<string, { startTime: number, startY: number, rotation: [number, number, number] }>>(new Map());
  const lastUpdateRef = useRef<Map<string, WasteItem>>(new Map());

  useFrame((state, delta) => {
    items.forEach(item => {
      if (item.status === 'DROPPED') return;

      const targetX = BIN_START_X + (item.targetBinId * BIN_SPACING);
      const currentWorldX = -15 + (item.position * 0.5); 

      // --- Movement Logic ---
      if (item.status === 'MOVING' || item.status === 'SCANNED') {
          // Move forward
          if (currentWorldX < targetX) {
             const newPos = item.position + (CONVEYOR_SPEED * 2); 
             
             let newStatus = item.status;
             if (currentWorldX > SCAN_X && item.status === 'MOVING') {
                newStatus = 'SCANNED';
             }

             const newItem = { ...item, position: newPos, status: newStatus };
             const lastUpdate = lastUpdateRef.current.get(item.id);
             
             // Only update if position or status changed
             if (!lastUpdate || lastUpdate.position !== newItem.position || lastUpdate.status !== newItem.status) {
               updateItem(newItem);
               lastUpdateRef.current.set(item.id, newItem);
             }
          } else {
             // Reached target - start drop animation
             const newItem = { ...item, status: 'PUSHED' };
             const lastUpdate = lastUpdateRef.current.get(item.id);
             
             // Only update once
             if (lastUpdate?.status !== 'PUSHED') {
               updateItem(newItem);
               lastUpdateRef.current.set(item.id, newItem);
             }
             
             // Initialize drop animation with random rotation
             if (!dropStates.current.has(item.id)) {
               dropStates.current.set(item.id, {
                 startTime: state.clock.elapsedTime,
                 startY: BELT_HEIGHT,
                 rotation: [
                   Math.random() * Math.PI * 2,
                   Math.random() * Math.PI * 2,
                   Math.random() * Math.PI * 2
                 ]
               });
             }
          }
      }
    });
  });

  return (
    <group>
      {items.map(item => {
        const worldX = -15 + (item.position * 0.5);
        const typeConfig = ITEM_TYPES[item.type];
        
        if (item.status === 'DROPPED') return null;

        // Calculate Y position and rotation based on drop state
        let posY = BELT_HEIGHT;
        let posZ = 0;
        let rotation: [number, number, number] = [0, 0, 0];
        let scale = 1;

        if (item.status === 'PUSHED') {
            const dropData = dropStates.current.get(item.id);
            if (dropData) {
                const elapsed = performance.now() / 1000 - dropData.startTime;
                
                // Physics: gravity = 9.8, initial velocity = 0
                const fallDistance = 0.5 * 9.8 * elapsed * elapsed;
                posY = Math.max(3.5, dropData.startY - fallDistance);
                
                // Rotation during fall
                const rotSpeed = 3;
                rotation = [
                  dropData.rotation[0] + elapsed * rotSpeed,
                  dropData.rotation[1] + elapsed * rotSpeed * 1.5,
                  dropData.rotation[2] + elapsed * rotSpeed * 0.8
                ];
                
                // Slight bounce/squash effect on landing
                if (posY <= 3.5) {
                  scale = 1 - Math.min(0.15, (3.5 - posY) * 0.5);
                }
            }
        }

        // Add slight hover/vibration when SCANNED
        if (item.status === 'SCANNED') {
          posY += Math.sin(worldX * 5) * 0.05;
        }

        return (
          <group key={item.id} position={[worldX, posY, posZ]} rotation={rotation} scale={scale}>
             {/* Add glow effect for scanned items */}
             {item.status === 'SCANNED' && (
               <pointLight color="#d97706" intensity={2} distance={2} />
             )}
             
             {/* Render different geometry based on type */}
             {item.type === 'Flower' && (
                <Sphere args={[0.35, 16, 16]}>
                    <meshStandardMaterial color={typeConfig.color} roughness={0.8} />
                </Sphere>
             )}
             {item.type === 'Coconut' && (
                <Sphere args={[0.45, 16, 16]}>
                    <meshStandardMaterial color={typeConfig.color} roughness={0.9} map={null} />
                </Sphere>
             )}
             {item.type === 'Plastic' && (
                <Cylinder args={[0.2, 0.2, 0.7, 12]} rotation={[0, 0, Math.PI/2]}>
                     <meshStandardMaterial color={typeConfig.color} metalness={0.8} roughness={0.2} transparent opacity={0.9} />
                </Cylinder>
             )}
             {(item.type === 'Leafy' || item.type === 'Textile') && (
                <Box args={[0.6, 0.1, 0.6]}>
                     <meshStandardMaterial color={typeConfig.color} roughness={1} />
                </Box>
             )}
             {item.type === 'Metal' && (
                <Dodecahedron args={[0.3, 0]}>
                     <meshStandardMaterial color={typeConfig.color} metalness={1.0} roughness={0.3} />
                </Dodecahedron>
             )}
             {item.type === 'Others' && (
                <Sphere args={[0.3, 12, 12]}>
                     <meshStandardMaterial color={typeConfig.color} roughness={0.7} wireframe opacity={0.8} transparent />
                </Sphere>
             )}
          </group>
        )
      })}
    </group>
  );
}
