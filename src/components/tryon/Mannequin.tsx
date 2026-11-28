import { ContactShadows, OrbitControls } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

export type Gender = 'women' | 'men';

/** Ek garment ka look — colour + product photo (texture) */
export interface Garment {
  color: string;
  /** Product photo → fabric texture (optional) */
  map?: string;
}

export interface Outfit3D {
  top?: Garment;
  bottom?: Garment;
  outer?: Garment;
}

/** Product photo ko texture me badlo (fail ho to null — colour hi dikhega). */
function useTexture(url?: string): THREE.Texture | null {
  return useMemo(() => {
    if (!url) return null;
    try {
      const tex = new THREE.TextureLoader().load(url);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
      return tex;
    } catch {
      return null;
    }
  }, [url]);
}

const SKIN = '#e7c9ad';
const STAND = '#cfc6bb';

function GarmentMaterial({ g, fallback }: { g?: Garment; fallback: string }) {
  const map = useTexture(g?.map);
  if (!g) return <meshStandardMaterial color={fallback} roughness={0.75} />;
  return <meshStandardMaterial color={g.color || fallback} map={map ?? undefined} roughness={0.68} metalness={0.04} />;
}

/**
 * Rotatable 360° mannequin — sirf primitives se bana (koi external model
 * asset nahi → offline bhi chalega). Gender switch par proportion smooth
 * interpolate hote hain; garments top/bottom/outer layer me apply hote hain.
 */
function Figure({ gender, outfit }: { gender: Gender; outfit: Outfit3D }) {
  const t = useRef(gender === 'men' ? 1 : 0); // 0 = women, 1 = men
  const torso = useRef<THREE.Group>(null);
  const hips = useRef<THREE.Group>(null);
  const legs = useRef<THREE.Group>(null);
  const skirt = useRef<THREE.Mesh>(null);
  const arms = useRef<THREE.Group>(null);
  const root = useRef<THREE.Group>(null);

  useFrame((_, dt) => {
    const target = gender === 'men' ? 1 : 0;
    // smooth damp — switch par pop nahi
    t.current = THREE.MathUtils.damp(t.current, target, 6, Math.min(dt, 0.1));
    const k = t.current;
    if (root.current) root.current.position.y = 0;
    if (torso.current) {
      torso.current.scale.set(0.9 + k * 0.28, 1, 0.86 + k * 0.1);
    }
    if (hips.current) hips.current.scale.set(1.06 - k * 0.24, 1, 1);
    if (arms.current) arms.current.position.x = 0.005 + k * 0.045;
    if (legs.current) legs.current.visible = true;
    if (skirt.current) {
      // Women: skirt flare · Men: trouser (skirt shrink ho jata hai)
      const s = Math.max(0.001, 1 - k * 0.97);
      skirt.current.scale.set(1, s, 1);
      skirt.current.position.y = 0.62 - (1 - s) * 0.1;
      skirt.current.visible = s > 0.05;
    }
  });

  return (
    <group ref={root} position={[0, 0, 0]}>
      {/* base stand */}
      <mesh position={[0, 0.01, 0]} receiveShadow>
        <cylinderGeometry args={[0.34, 0.4, 0.03, 40]} />
        <meshStandardMaterial color={STAND} roughness={0.9} />
      </mesh>

      {/* legs (trouser) — hamesha visible, skirt inke upar baithta hai */}
      <group ref={legs}>
        {[-1, 1].map((side) => (
          <group key={side} position={[0.09 * side, 0.42, 0]}>
            <mesh castShadow>
              <capsuleGeometry args={[0.075, 0.6, 6, 16]} />
              <GarmentMaterial g={outfit.bottom} fallback="#3a3a42" />
            </mesh>
          </group>
        ))}
      </group>

      {/* skirt / ghaghra layer (women) */}
      <mesh ref={skirt} position={[0, 0.62, 0]} castShadow>
        <coneGeometry args={[0.44, 0.62, 36, 1, true]} />
        <GarmentMaterial g={outfit.bottom} fallback="#7a1f38" />
      </mesh>

      {/* hips */}
      <group ref={hips} position={[0, 0.86, 0]}>
        <mesh castShadow>
          <capsuleGeometry args={[0.15, 0.08, 6, 20]} />
          <GarmentMaterial g={outfit.bottom} fallback="#3a3a42" />
        </mesh>
      </group>

      {/* torso + top garment */}
      <group ref={torso} position={[0, 1.18, 0]}>
        <mesh castShadow>
          <capsuleGeometry args={[0.155, 0.3, 8, 24]} />
          <GarmentMaterial g={outfit.top} fallback="#efe7dc" />
        </mesh>
        {/* shoulders (subtle) */}
        <mesh position={[0, 0.2, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.075, 0.26, 6, 16]} />
          <GarmentMaterial g={outfit.top} fallback="#efe7dc" />
        </mesh>
      </group>

      {/* outerwear — open jacket (partial cylinder) */}
      {outfit.outer && (
        <group position={[0, 1.16, 0]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.24, 0.26, 0.5, 28, 1, true, -Math.PI * 0.62, Math.PI * 1.24]} />
            <GarmentMaterial g={outfit.outer} fallback="#2b2b33" />
          </mesh>
        </group>
      )}

      {/* arms */}
      <group ref={arms}>
        {[-1, 1].map((side) => (
          <group key={side} position={[0.235 * side, 1.3, 0]} rotation-z={side * 0.16}>
            <mesh position={[0, -0.24, 0]} castShadow>
              <capsuleGeometry args={[0.055, 0.4, 6, 14]} />
              <meshStandardMaterial color={SKIN} roughness={0.8} />
            </mesh>
          </group>
        ))}
      </group>

      {/* neck + head */}
      <mesh position={[0, 1.47, 0]}>
        <cylinderGeometry args={[0.055, 0.06, 0.1, 16]} />
        <meshStandardMaterial color={SKIN} roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.62, 0]} castShadow>
        <sphereGeometry args={[0.115, 28, 24]} />
        <meshStandardMaterial color={SKIN} roughness={0.85} />
      </mesh>
      {/* hair cap */}
      <mesh position={[0, 1.655, -0.012]}>
        <sphereGeometry args={[0.118, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
        <meshStandardMaterial color="#241a16" roughness={0.95} />
      </mesh>
    </group>
  );
}

/** 360° rotatable studio canvas — light, floor shadow, orbit controls. */
export default function Mannequin({ gender, outfit }: { gender: Gender; outfit: Outfit3D }) {
  return (
    <>
      <ambientLight intensity={0.75} />
      <directionalLight position={[3, 5, 3]} intensity={1.35} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-4, 2.5, -3]} intensity={0.5} color="#ffe6c9" />
      <spotLight position={[0, 4.5, 2]} angle={0.5} intensity={0.7} penumbra={0.8} />

      <group position={[0, -0.9, 0]}>
        <Figure gender={gender} outfit={outfit} />
        <ContactShadows position={[0, 0.02, 0]} opacity={0.42} scale={4} blur={2.4} far={2} resolution={512} />
      </group>

      <OrbitControls
        enablePan={false}
        enableZoom
        minPolarAngle={Math.PI * 0.18}
        maxPolarAngle={Math.PI * 0.62}
        minDistance={2.1}
        maxDistance={5.2}
        target={[0, 0.15, 0]}
        autoRotate
        autoRotateSpeed={0.6}
        makeDefault
      />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.9, 0]} receiveShadow>
        <circleGeometry args={[3.2, 48]} />
        <meshStandardMaterial color="#f4efe8" roughness={1} />
      </mesh>
    </>
  );
}
