import React, { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import * as THREE from 'three';

export interface D20Handle {
  rollRiggedFail: (onTease20?: () => void, onAuraKick?: () => void, onDone?: () => void) => void;
  rollNat20Hero: (onDone?: () => void) => void;
  rollNumber: (target: number, onDone?: () => void) => void;
}

interface D20SceneProps {
  size?: number;
  glowMode?: 'gold' | 'crimson' | 'hero';
}

function createFaceTexture(num: number): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;

  // Rich obsidian-amethyst metallic gradient
  const bg = ctx.createRadialGradient(128, 138, 12, 128, 138, 145);
  if (num === 20) {
    bg.addColorStop(0, '#3a2a0e');
    bg.addColorStop(0.6, '#1f1712');
    bg.addColorStop(1, '#0e0b16');
  } else if (num === 1) {
    bg.addColorStop(0, '#3a0e18');
    bg.addColorStop(0.65, '#1a0b15');
    bg.addColorStop(1, '#0c0913');
  } else {
    bg.addColorStop(0, '#232642');
    bg.addColorStop(0.65, '#14172b');
    bg.addColorStop(1, '#0b0c18');
  }
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 256);

  // Inner gilded triangle outline matching UV coordinates
  ctx.strokeStyle = num === 20 ? '#ffe08a' : num === 1 ? '#f43f5e' : 'rgba(212, 164, 76, 0.55)';
  ctx.lineWidth = num === 20 || num === 1 ? 6 : 3.5;
  ctx.beginPath();
  ctx.moveTo(128, 34);
  ctx.lineTo(32, 206);
  ctx.lineTo(224, 206);
  ctx.closePath();
  ctx.stroke();

  // Number glyph centered in equilateral triangle centroid (y ≈ 148)
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = num >= 10 ? '700 68px Georgia, serif' : '700 76px Georgia, serif';

  if (num === 20) {
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#fff3c4';
  } else if (num === 1) {
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 16;
    ctx.fillStyle = '#fda4af';
  } else {
    ctx.shadowColor = 'rgba(212, 164, 76, 0.55)';
    ctx.shadowBlur = 8;
    ctx.fillStyle = '#f4d284';
  }

  ctx.fillText(String(num), 128, 148);

  // Underline 6 and 9 so they are unambiguous
  if (num === 6 || num === 9) {
    ctx.fillRect(108, 184, 40, 4);
  }
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

export const D20Scene = forwardRef<D20Handle, D20SceneProps>(({ size = 230, glowMode = 'gold' }, ref) => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const animStateRef = useRef<{
    mode: 'idle' | 'rolling' | 'rigged_tease' | 'rigged_kick' | 'hero_slam';
    startTime: number;
    startQuat: THREE.Quaternion;
    targetQuat: THREE.Quaternion;
    midQuat: THREE.Quaternion;
    duration: number;
    spinAxis: THREE.Vector3;
    spinSpeed: number;
    callbacks: {
      onTease20?: () => void;
      onAuraKick?: () => void;
      onDone?: () => void;
    };
    teaseFired?: boolean;
    kickFired?: boolean;
  }>({
    mode: 'idle',
    startTime: 0,
    startQuat: new THREE.Quaternion(),
    targetQuat: new THREE.Quaternion(),
    midQuat: new THREE.Quaternion(),
    duration: 1400,
    spinAxis: new THREE.Vector3(1, 1, 0.4).normalize(),
    spinSpeed: 10,
    callbacks: {},
  });

  const faceQuatsRef = useRef<Record<number, THREE.Quaternion>>({});
  const meshRef = useRef<THREE.Group | null>(null);
  const accentLightRef = useRef<THREE.PointLight | null>(null);

  useEffect(() => {
    const light = accentLightRef.current;
    if (!light) return;
    if (glowMode === 'crimson') {
      light.color.set('#f43f5e');
      light.intensity = 10;
    } else if (glowMode === 'hero') {
      light.color.set('#fde047');
      light.intensity = 14;
    } else {
      light.color.set('#f4d284');
      light.intensity = 8;
    }
  }, [glowMode]);

  useImperativeHandle(ref, () => ({
    rollRiggedFail(onTease20, onAuraKick, onDone) {
      const group = meshRef.current;
      if (!group) return;
      const q20 = faceQuatsRef.current[20]?.clone() || new THREE.Quaternion();
      const q1 = faceQuatsRef.current[1]?.clone() || new THREE.Quaternion();
      animStateRef.current = {
        mode: 'rigged_tease',
        startTime: performance.now(),
        startQuat: group.quaternion.clone(),
        midQuat: q20,
        targetQuat: q1,
        duration: 1450,
        spinAxis: new THREE.Vector3(0.75, 1, 0.35).normalize(),
        spinSpeed: 14,
        callbacks: { onTease20, onAuraKick, onDone },
        teaseFired: false,
        kickFired: false,
      };
    },
    rollNat20Hero(onDone) {
      const group = meshRef.current;
      if (!group) return;
      const q20 = faceQuatsRef.current[20]?.clone() || new THREE.Quaternion();
      animStateRef.current = {
        mode: 'hero_slam',
        startTime: performance.now(),
        startQuat: group.quaternion.clone(),
        midQuat: q20,
        targetQuat: q20,
        duration: 2150,
        spinAxis: new THREE.Vector3(0.4, 1, 0.6).normalize(),
        spinSpeed: 20,
        callbacks: { onDone },
      };
    },
    rollNumber(target, onDone) {
      const group = meshRef.current;
      if (!group) return;
      const qT = faceQuatsRef.current[Math.max(1, Math.min(20, target))]?.clone() || new THREE.Quaternion();
      animStateRef.current = {
        mode: 'rolling',
        startTime: performance.now(),
        startQuat: group.quaternion.clone(),
        midQuat: qT,
        targetQuat: qT,
        duration: 1750,
        spinAxis: new THREE.Vector3(Math.random() + 0.3, Math.random() + 0.5, 0.4).normalize(),
        spinSpeed: 13,
        callbacks: { onDone },
      };
    },
  }));

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(36, 1, 0.1, 100);
    camera.position.set(0, 0, 5.4);

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    mount.innerHTML = '';
    mount.appendChild(renderer.domElement);

    // Lighting
    const ambient = new THREE.AmbientLight('#b8c1ec', 1.45);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight('#fff2cc', 2.4);
    keyLight.position.set(3, 4, 5);
    scene.add(keyLight);

    const rimLight = new THREE.PointLight('#7c4dff', 6, 12);
    rimLight.position.set(-3.5, -2.5, 2.5);
    scene.add(rimLight);

    const accentLight = new THREE.PointLight('#f4d284', 8, 14);
    accentLight.position.set(0, 1.8, 3.8);
    scene.add(accentLight);
    accentLightRef.current = accentLight;

    // Build non-indexed Icosahedron so each of 20 faces has clean equilateral UVs and its own numbered texture
    const rawGeo = new THREE.IcosahedronGeometry(1.48, 0);
    const geo = rawGeo.index ? rawGeo.toNonIndexed() : rawGeo;
    const pos = geo.attributes.position;
    const uvs = new Float32Array(pos.count * 2);
    const materials: THREE.MeshStandardMaterial[] = [];
    const faceQuats: Record<number, THREE.Quaternion> = {};

    const vA = new THREE.Vector3();
    const vB = new THREE.Vector3();
    const vC = new THREE.Vector3();
    const ab = new THREE.Vector3();
    const ac = new THREE.Vector3();
    const normal = new THREE.Vector3();
    const centroid = new THREE.Vector3();

    geo.clearGroups();

    for (let f = 0; f < 20; f++) {
      const i0 = f * 3;
      vA.fromBufferAttribute(pos, i0);
      vB.fromBufferAttribute(pos, i0 + 1);
      vC.fromBufferAttribute(pos, i0 + 2);

      // Assign equilateral UVs: vA=top(0.5, 0.87), vB=bottom-left(0.12, 0.19), vC=bottom-right(0.88, 0.19)
      uvs[i0 * 2] = 0.5;
      uvs[i0 * 2 + 1] = 0.87;
      uvs[(i0 + 1) * 2] = 0.12;
      uvs[(i0 + 1) * 2 + 1] = 0.19;
      uvs[(i0 + 2) * 2] = 0.88;
      uvs[(i0 + 2) * 2 + 1] = 0.19;

      ab.subVectors(vB, vA);
      ac.subVectors(vC, vA);
      normal.crossVectors(ab, ac).normalize();
      centroid.copy(vA).add(vB).add(vC).divideScalar(3);

      // Local "up" vector points from base midpoint toward vA
      const upDir = new THREE.Vector3().subVectors(vA, centroid).normalize();
      const rightDir = new THREE.Vector3().crossVectors(upDir, normal).normalize();
      const orthoUp = new THREE.Vector3().crossVectors(normal, rightDir).normalize();

      // Basis matrix where columns are (rightDir, orthoUp, normal) — its transpose rotates this face to (+X, +Y, +Z) facing camera!
      const rotMat = new THREE.Matrix4().makeBasis(rightDir, orthoUp, normal).transpose();
      const q = new THREE.Quaternion().setFromRotationMatrix(rotMat);
      const faceNum = f + 1;
      faceQuats[faceNum] = q;

      geo.addGroup(i0, 3, f);
      materials.push(
        new THREE.MeshStandardMaterial({
          map: createFaceTexture(faceNum),
          metalness: 0.42,
          roughness: 0.28,
        })
      );
    }

    geo.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
    geo.computeVertexNormals();
    faceQuatsRef.current = faceQuats;

    const group = new THREE.Group();
    const diceMesh = new THREE.Mesh(geo, materials);
    group.add(diceMesh);

    // Gilded metallic edges
    const edges = new THREE.EdgesGeometry(geo, 1);
    const edgeMat = new THREE.LineBasicMaterial({ color: '#f4d284', transparent: true, opacity: 0.85 });
    const wire = new THREE.LineSegments(edges, edgeMat);
    wire.scale.setScalar(1.006);
    group.add(wire);

    // Initial resting orientation showing 20 slightly tilted
    group.quaternion.copy(faceQuats[20]);
    scene.add(group);
    meshRef.current = group;

    let rafId = 0;
    const tempQuat = new THREE.Quaternion();
    const spinQuat = new THREE.Quaternion();

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const st = animStateRef.current;

      if (st.mode === 'idle') {
        group.rotation.y += 0.0055;
        group.rotation.x += 0.0022;
        group.position.y = Math.sin(now * 0.0024) * 0.09;
        group.scale.setScalar(1);
      } else if (st.mode === 'rolling' || st.mode === 'hero_slam') {
        const t = Math.min(1, (now - st.startTime) / st.duration);
        const easeOut = 1 - Math.pow(1 - t, 3);

        // Multi-turn spin tapering smoothly into exact target face
        const remainingSpins = (1 - easeOut) * (st.mode === 'hero_slam' ? 18 : 11);
        spinQuat.setFromAxisAngle(st.spinAxis, remainingSpins);
        tempQuat.copy(st.targetQuat).premultiply(spinQuat);
        group.quaternion.copy(tempQuat);

        // Dramatic jump & slam for hero NAT 20
        if (st.mode === 'hero_slam') {
          const arc = Math.sin(t * Math.PI);
          group.position.y = arc * 0.55;
          group.scale.setScalar(1 + (t > 0.82 ? Math.sin(((t - 0.82) / 0.18) * Math.PI) * 0.28 : arc * 0.12));
        } else {
          group.position.y = Math.sin(t * Math.PI) * 0.35;
          group.scale.setScalar(1);
        }

        if (t >= 1) {
          group.quaternion.copy(st.targetQuat);
          group.position.y = 0;
          group.scale.setScalar(1);
          st.mode = 'idle'; // Pause gently? Keep settled by switching to a gentle float around target
          st.mode = 'idle';
          // Actually freeze on result cleanly: overwrite idle drift by stopping rotation? Let's keep settled!
          st.callbacks.onDone?.();
          // Override mode to 'settled' via small trick
          animStateRef.current.mode = 'rolling';
          animStateRef.current.startTime = now - 99999;
          animStateRef.current.callbacks = {};
        }
      } else if (st.mode === 'rigged_tease') {
        const elapsed = now - st.startTime;
        // Phase 1 (0..1800ms): Smooth dramatic tumble onto 20!
        if (elapsed < 1800) {
          const t = elapsed / 1800;
          const easeOut = 1 - Math.pow(1 - t, 3);
          const remainingSpins = (1 - easeOut) * 11;
          spinQuat.setFromAxisAngle(st.spinAxis, remainingSpins);
          group.quaternion.copy(st.midQuat).premultiply(spinQuat);
          group.position.y = Math.sin(t * Math.PI) * 0.4;
        }
        // Phase 2 (1800..3850ms): FULL 2.05s readable hold on 20 so player sees & celebrates 20!
        else if (elapsed < 3850) {
          if (!st.teaseFired) {
            st.teaseFired = true;
            st.callbacks.onTease20?.();
          }
          const wobble = Math.sin((elapsed - 1800) * 0.014) * 0.05;
          spinQuat.setFromAxisAngle(new THREE.Vector3(0, 0, 1), wobble);
          group.quaternion.copy(st.midQuat).premultiply(spinQuat);
          group.position.y = 0.06;
          group.scale.setScalar(1.06);
        }
        // Phase 3 (3850..5350ms): BYKOBAKA CURSE KICK! Flips violently & dramatically onto 1!
        else if (elapsed < 5350) {
          if (!st.kickFired) {
            st.kickFired = true;
            st.callbacks.onAuraKick?.();
          }
          const t = (elapsed - 3850) / 1500;
          const ease = 1 - Math.pow(1 - t, 3);
          const kickSpin = (1 - ease) * 8.5;
          spinQuat.setFromAxisAngle(new THREE.Vector3(1, -0.6, 0.5).normalize(), kickSpin);
          group.quaternion.copy(st.targetQuat).premultiply(spinQuat);
          group.position.y = Math.sin(t * Math.PI) * 0.65;
          group.scale.setScalar(1);
        } else {
          group.quaternion.copy(st.targetQuat);
          group.position.y = 0;
          group.scale.setScalar(1);
          const done = st.callbacks.onDone;
          st.callbacks = {};
          animStateRef.current.mode = 'rolling';
          animStateRef.current.startTime = now - 99999;
          done?.();
        }
      }

      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      renderer.dispose();
      geo.dispose();
      edges.dispose();
      materials.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
    };
  }, [size]);

  return (
    <div
      ref={mountRef}
      style={{ width: size, height: size }}
      className="relative mx-auto flex items-center justify-center select-none"
    />
  );
});

D20Scene.displayName = 'D20Scene';
