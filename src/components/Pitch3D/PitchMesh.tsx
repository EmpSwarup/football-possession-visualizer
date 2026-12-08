import React, { useRef, useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import {
  PitchVertexShader,
  PitchFragmentShader,
  SlabSideVertexShader,
  SlabSideFragmentShader,
} from './PitchShader';

interface PitchMeshProps {
  homeColor: string;
  awayColor: string;
  possessionPct: number; // 0 - 100 (Home possession)
  isPlaying: boolean;
  waveIntensity?: number;
}

export const PitchMesh: React.FC<PitchMeshProps> = ({
  homeColor,
  awayColor,
  possessionPct,
  isPlaying,
  waveIntensity = 1.0,
}) => {
  const meshRef = useRef<THREE.Group>(null);
  const topMaterialRef = useRef<THREE.ShaderMaterial>(null);
  const sideMaterialRef = useRef<THREE.ShaderMaterial>(null);

  const currentPossessionRef = useRef(possessionPct / 100);
  const targetPossessionRef = useRef(possessionPct / 100);

  // Pitch dimensions (Length = 13.0, Width = 8.5, Depth = 0.38)
  const PITCH_LENGTH = 13.0;
  const PITCH_WIDTH = 8.5;
  const PITCH_DEPTH = 0.38;

  // Memoize uniform objects once so re-renders never reset uTime or uPossession
  const topUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uPossession: { value: possessionPct / 100 },
      uColorHome: { value: new THREE.Color(homeColor) },
      uColorAway: { value: new THREE.Color(awayColor) },
      uLineColor: { value: new THREE.Color('#FFFFFF') },
      uNoiseScale: { value: 20.0 },
      uJaggedIntensity: { value: waveIntensity },
      uHeightScale: { value: 0.85 * waveIntensity },
      uWaveSpeed: { value: 1.2 },
      uStripeIntensity: { value: 1.0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  const sideUniforms = useMemo(
    () => ({
      uPossession: { value: possessionPct / 100 },
      uColorHome: { value: new THREE.Color(homeColor) },
      uColorAway: { value: new THREE.Color(awayColor) },
      uPitchLength: { value: PITCH_LENGTH },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Immediate target update when possession percentage changes
  useEffect(() => {
    const clamped = Math.min(0.98, Math.max(0.02, possessionPct / 100));
    targetPossessionRef.current = clamped;
  }, [possessionPct]);

  // Update team colors and parameters directly on shader materials
  useEffect(() => {
    if (topMaterialRef.current) {
      topMaterialRef.current.uniforms.uColorHome.value.set(homeColor);
      topMaterialRef.current.uniforms.uColorAway.value.set(awayColor);
      topMaterialRef.current.uniforms.uJaggedIntensity.value = waveIntensity;
      topMaterialRef.current.uniforms.uHeightScale.value = 0.85 * waveIntensity;
    }
    if (sideMaterialRef.current) {
      sideMaterialRef.current.uniforms.uColorHome.value.set(homeColor);
      sideMaterialRef.current.uniforms.uColorAway.value.set(awayColor);
    }
  }, [homeColor, awayColor, waveIntensity]);

  // Frame update for smooth continuous interpolation & shader time
  useFrame((_, delta) => {
    const lerpFactor = isPlaying ? Math.min(1.0, delta * 4.5) : Math.min(1.0, delta * 8.0);
    currentPossessionRef.current = THREE.MathUtils.lerp(
      currentPossessionRef.current,
      targetPossessionRef.current,
      lerpFactor
    );

    if (topMaterialRef.current) {
      topMaterialRef.current.uniforms.uPossession.value = currentPossessionRef.current;
      topMaterialRef.current.uniforms.uTime.value += delta;
    }

    if (sideMaterialRef.current) {
      sideMaterialRef.current.uniforms.uPossession.value = currentPossessionRef.current;
    }
  });

  return (
    <group ref={meshRef} position={[0, 0, 0]}>
      {/* 3D Top Face with Volumetric Height Mesh & Shader */}
      <mesh position={[0, PITCH_DEPTH / 2 + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[PITCH_LENGTH, PITCH_WIDTH, 128, 96]} />
        <shaderMaterial
          ref={topMaterialRef}
          vertexShader={PitchVertexShader}
          fragmentShader={PitchFragmentShader}
          uniforms={topUniforms}
        />
      </mesh>

      {/* 3D Slab Extruded Base */}
      <mesh position={[0, 0, 0]}>
        <boxGeometry args={[PITCH_LENGTH, PITCH_DEPTH, PITCH_WIDTH]} />
        <shaderMaterial
          ref={sideMaterialRef}
          vertexShader={SlabSideVertexShader}
          fragmentShader={SlabSideFragmentShader}
          uniforms={sideUniforms}
        />
      </mesh>

      {/* Subtle bottom shadow plane */}
      <mesh position={[0, -PITCH_DEPTH / 2 - 0.04, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[PITCH_LENGTH + 1.2, PITCH_WIDTH + 1.2]} />
        <meshBasicMaterial color="#000000" opacity={0.65} transparent />
      </mesh>
    </group>
  );
};
