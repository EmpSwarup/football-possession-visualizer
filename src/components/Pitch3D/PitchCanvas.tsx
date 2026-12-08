import React, { useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { PitchMesh } from './PitchMesh';
import type { CameraPreset } from '../../types/match';

interface CameraRigProps {
  preset: CameraPreset;
  interactiveParallax: boolean;
}

const CameraRig: React.FC<CameraRigProps> = ({ preset, interactiveParallax }) => {
  const { camera, pointer, size } = useThree();
  const targetPos = useRef(new THREE.Vector3(11.8, 14.5, 12.2));
  const targetLookAt = useRef(new THREE.Vector3(0, 0, 0));

  useFrame((_, delta) => {
    // Pull camera back smoothly on portrait/narrow viewports so the full 3D pitch stays framed
    const aspect = size.width / Math.max(1, size.height);
    const zoomFactor = aspect < 1 ? Math.min(1.85, 1.05 / aspect) : aspect < 1.3 ? 1.15 : 1.0;

    // Determine base position and camera up vector by preset
    if (preset === 'broadcast') {
      camera.up.set(0, 1, 0);
      targetPos.current.set(11.8 * zoomFactor, 14.5 * zoomFactor, 12.2 * zoomFactor);
      targetLookAt.current.set(0, 0, 0);
    } else if (preset === 'tactical') {
      camera.up.set(0, 0, -1);
      targetPos.current.set(0, 20.0 * zoomFactor, 0);
      targetLookAt.current.set(0, 0, 0);
    } else if (preset === 'sideline') {
      camera.up.set(0, 1, 0);
      targetPos.current.set(3.5 * zoomFactor, 7.0 * zoomFactor, 14.5 * zoomFactor);
      targetLookAt.current.set(0, 0, 0);
    }

    if (interactiveParallax && preset === 'broadcast') {
      // Slight smooth parallax with mouse movement
      const px = pointer.x * 1.2;
      const py = pointer.y * 0.9;
      camera.position.x = THREE.MathUtils.lerp(
        camera.position.x,
        targetPos.current.x + px,
        delta * 3.0
      );
      camera.position.y = THREE.MathUtils.lerp(
        camera.position.y,
        targetPos.current.y + py,
        delta * 3.0
      );
      camera.position.z = THREE.MathUtils.lerp(
        camera.position.z,
        targetPos.current.z,
        delta * 3.0
      );
      camera.lookAt(targetLookAt.current.x, targetLookAt.current.y, targetLookAt.current.z);
    } else if (preset !== 'cinematic') {
      camera.position.lerp(targetPos.current, delta * 4.5);
      camera.lookAt(targetLookAt.current);
    }
  });

  return null;
};

interface PitchCanvasProps {
  homeColor: string;
  awayColor: string;
  possessionPct: number;
  isPlaying: boolean;
  cameraPreset: CameraPreset;
  enableParallax?: boolean;
  waveIntensity?: number;
}

export const PitchCanvas: React.FC<PitchCanvasProps> = ({
  homeColor,
  awayColor,
  possessionPct,
  isPlaying,
  cameraPreset,
  enableParallax = true,
  waveIntensity = 1.0,
}) => {
  return (
    <div className="relative w-full h-full">
      {/* Three.js Canvas */}
      <Canvas
        gl={{
          antialias: true,
          preserveDrawingBuffer: true,
          powerPreference: 'high-performance',
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 1.15,
        }}
        className="w-full h-full"
      >
        <PerspectiveCamera makeDefault position={[11.8, 14.5, 12.2]} fov={38} />

        <CameraRig preset={cameraPreset} interactiveParallax={enableParallax} />

        {/* Ambient & Directional Lights with dynamic specular lighting */}
        <ambientLight intensity={0.9} />
        <directionalLight position={[12, 22, 12]} intensity={1.6} castShadow />
        <directionalLight position={[-10, 16, -10]} intensity={0.8} />
        <pointLight position={[-8, 7, -8]} intensity={0.7} color={homeColor} />
        <pointLight position={[8, 7, 8]} intensity={0.7} color={awayColor} />

        {/* The 3D Volumetric Pitch */}
        <PitchMesh
          homeColor={homeColor}
          awayColor={awayColor}
          possessionPct={possessionPct}
          isPlaying={isPlaying}
          waveIntensity={waveIntensity}
        />

        {/* Orbit controls in cinematic mode */}
        {cameraPreset === 'cinematic' && (
          <OrbitControls
            enableDamping
            dampingFactor={0.05}
            maxPolarAngle={Math.PI / 2.05}
            minDistance={8}
            maxDistance={30}
          />
        )}
      </Canvas>
    </div>
  );
};
