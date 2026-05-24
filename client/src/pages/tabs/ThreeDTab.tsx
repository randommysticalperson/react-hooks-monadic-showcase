import { useRef, useState, Suspense } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import {
  OrbitControls,
  Environment,
  ContactShadows,
  Float,
  Text3D,
  MeshDistortMaterial,
  MeshWobbleMaterial,
  Stars,
  Grid,
  Html,
  useProgress,
} from "@react-three/drei";
import * as THREE from "three";
import { CodeSnippet } from "@/components/CodeSnippet";
import { cn } from "@/lib/utils";
import { Cuboid, RotateCcw, Play, Pause } from "lucide-react";

// ─── 3D Geometry Components ───────────────────────────────────────────────────

function AnimatedBox({
  position,
  color,
  speed = 1,
  wireframe = false,
}: {
  position: [number, number, number];
  color: string;
  speed?: number;
  wireframe?: boolean;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.x = state.clock.elapsedTime * 0.5 * speed;
    meshRef.current.rotation.y = state.clock.elapsedTime * 0.3 * speed;
  });

  return (
    <mesh ref={meshRef} position={position} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={color} wireframe={wireframe} roughness={0.3} metalness={0.7} />
    </mesh>
  );
}

function AnimatedSphere({
  position,
  color,
  speed = 1,
}: {
  position: [number, number, number];
  color: string;
  speed?: number;
}) {
  return (
    <Float speed={speed * 2} rotationIntensity={0.5} floatIntensity={0.5}>
      <mesh position={position} castShadow>
        <sphereGeometry args={[0.7, 32, 32]} />
        <MeshDistortMaterial color={color} distort={0.3} speed={2} roughness={0.2} metalness={0.8} />
      </mesh>
    </Float>
  );
}

function AnimatedTorus({
  position,
  color,
  speed = 1,
}: {
  position: [number, number, number];
  color: string;
  speed?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.x = state.clock.elapsedTime * 0.4 * speed;
    meshRef.current.rotation.z = state.clock.elapsedTime * 0.2 * speed;
  });

  return (
    <mesh ref={meshRef} position={position} castShadow>
      <torusGeometry args={[0.6, 0.25, 16, 64]} />
      <MeshWobbleMaterial color={color} factor={0.3} speed={1.5} roughness={0.1} metalness={0.9} />
    </mesh>
  );
}

function AnimatedOctahedron({
  position,
  color,
  speed = 1,
}: {
  position: [number, number, number];
  color: string;
  speed?: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y = state.clock.elapsedTime * 0.6 * speed;
    meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.4) * 0.3;
  });

  return (
    <mesh ref={meshRef} position={position} castShadow>
      <octahedronGeometry args={[0.8]} />
      <meshStandardMaterial color={color} roughness={0.05} metalness={0.95} />
    </mesh>
  );
}

function Loader() {
  const { progress } = useProgress();
  return (
    <Html center>
      <div className="flex flex-col items-center gap-2 text-white">
        <div className="w-32 h-1 bg-white/20 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="text-xs font-mono">{Math.round(progress)}%</span>
      </div>
    </Html>
  );
}

// ─── Scene ────────────────────────────────────────────────────────────────────

type ScenePreset = "studio" | "sunset" | "dawn" | "night" | "warehouse";

function Scene({
  preset,
  wireframe,
  speed,
  showGrid,
  showStars,
}: {
  preset: ScenePreset;
  wireframe: boolean;
  speed: number;
  showGrid: boolean;
  showStars: boolean;
}) {
  return (
    <>
      {showStars && <Stars radius={100} depth={50} count={3000} factor={4} fade speed={1} />}
      {showGrid && (
        <Grid
          args={[20, 20]}
          cellSize={1}
          cellThickness={0.5}
          cellColor="#333"
          sectionSize={5}
          sectionThickness={1}
          sectionColor="#555"
          fadeDistance={25}
          position={[0, -2, 0]}
        />
      )}

      <ambientLight intensity={0.3} />
      <directionalLight position={[5, 5, 5]} intensity={1} castShadow />
      <pointLight position={[-5, 5, -5]} intensity={0.5} color="#8b5cf6" />

      <AnimatedBox position={[-3, 0, 0]} color="#8b5cf6" speed={speed} wireframe={wireframe} />
      <AnimatedSphere position={[0, 0, 0]} color="#06b6d4" speed={speed} />
      <AnimatedTorus position={[3, 0, 0]} color="#f59e0b" speed={speed} />
      <AnimatedOctahedron position={[0, 2.5, 0]} color="#10b981" speed={speed} />

      <ContactShadows
        position={[0, -2, 0]}
        opacity={0.4}
        scale={12}
        blur={2}
        far={4}
        color="#000"
      />

      <Environment preset={preset} background={false} />
      <OrbitControls
        enablePan
        enableZoom
        enableRotate
        autoRotate={false}
        minDistance={3}
        maxDistance={20}
      />
    </>
  );
}

// ─── Code Sample ──────────────────────────────────────────────────────────────

const SCENE_CODE = `import { Canvas, useFrame } from "@react-three/fiber";
import {
  OrbitControls, Environment, ContactShadows,
  Float, MeshDistortMaterial, Stars
} from "@react-three/drei";
import { useRef } from "react";

// Animated geometry with useFrame hook
function AnimatedBox({ position, color }) {
  const meshRef = useRef();

  useFrame((state) => {
    meshRef.current.rotation.x = state.clock.elapsedTime * 0.5;
    meshRef.current.rotation.y = state.clock.elapsedTime * 0.3;
  });

  return (
    <mesh ref={meshRef} position={position} castShadow>
      <boxGeometry args={[1, 1, 1]} />
      <meshStandardMaterial color={color} metalness={0.7} roughness={0.3} />
    </mesh>
  );
}

// Floating sphere with distort material
function FloatingSphere({ position, color }) {
  return (
    <Float speed={4} rotationIntensity={0.5} floatIntensity={0.5}>
      <mesh position={position}>
        <sphereGeometry args={[0.7, 32, 32]} />
        <MeshDistortMaterial color={color} distort={0.3} speed={2} metalness={0.8} />
      </mesh>
    </Float>
  );
}

// Full scene with Drei helpers
function Scene() {
  return (
    <Canvas shadows camera={{ position: [0, 2, 8], fov: 50 }}>
      <Suspense fallback={<Loader />}>
        <Stars radius={100} depth={50} count={3000} />
        <ambientLight intensity={0.3} />
        <directionalLight position={[5, 5, 5]} castShadow />

        <AnimatedBox position={[-3, 0, 0]} color="#8b5cf6" />
        <FloatingSphere position={[0, 0, 0]} color="#06b6d4" />

        <ContactShadows position={[0, -2, 0]} opacity={0.4} blur={2} />
        <Environment preset="studio" />
        <OrbitControls enableZoom enableRotate autoRotate />
      </Suspense>
    </Canvas>
  );
}`;

// ─── Main Tab ─────────────────────────────────────────────────────────────────

const PRESETS: ScenePreset[] = ["studio", "sunset", "dawn", "night", "warehouse"];

export default function ThreeDTab() {
  const [preset, setPreset] = useState<ScenePreset>("studio");
  const [wireframe, setWireframe] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [showGrid, setShowGrid] = useState(true);
  const [showStars, setShowStars] = useState(true);
  const [isPlaying, setIsPlaying] = useState(true);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-bold text-foreground">3D Scene</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Interactive 3D with{" "}
            <a
              href="https://docs.pmnd.rs/react-three-fiber"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              React Three Fiber
            </a>{" "}
            +{" "}
            <a
              href="https://github.com/pmndrs/drei"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline"
            >
              Drei
            </a>
            . Drag to orbit, scroll to zoom.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-muted-foreground px-3 py-1.5 rounded-full border border-border/50 bg-secondary/30">
          <Cuboid className="w-3.5 h-3.5" />
          <span>@react-three/drei</span>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 p-3 rounded-xl border border-border/50 bg-secondary/10">
        {/* Preset */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Environment:</span>
          <div className="flex gap-1">
            {PRESETS.map((p) => (
              <button
                key={p}
                onClick={() => setPreset(p)}
                className={cn(
                  "px-2.5 py-1 text-xs rounded-md capitalize font-medium transition-all duration-150",
                  preset === p
                    ? "bg-primary/15 text-primary border border-primary/30"
                    : "bg-secondary/30 text-muted-foreground border border-border/50 hover:text-foreground"
                )}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        <div className="w-px h-4 bg-border hidden sm:block" />

        {/* Speed */}
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">Speed:</span>
          <input
            type="range"
            min={0}
            max={3}
            step={0.1}
            value={isPlaying ? speed : 0}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="w-20 accent-primary"
          />
          <span className="text-xs font-mono text-foreground w-6">{isPlaying ? speed.toFixed(1) : "0"}</span>
        </div>

        <div className="w-px h-4 bg-border hidden sm:block" />

        {/* Toggles */}
        <div className="flex items-center gap-2">
          <ToggleButton label="Wireframe" active={wireframe} onClick={() => setWireframe((v) => !v)} />
          <ToggleButton label="Grid" active={showGrid} onClick={() => setShowGrid((v) => !v)} />
          <ToggleButton label="Stars" active={showStars} onClick={() => setShowStars((v) => !v)} />
        </div>

        <div className="ml-auto flex gap-2">
          <button
            onClick={() => setIsPlaying((v) => !v)}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-secondary border border-border/50 text-foreground hover:bg-secondary/80 transition-all active:scale-[0.97]"
          >
            {isPlaying ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
            {isPlaying ? "Pause" : "Play"}
          </button>
          <button
            onClick={() => { setSpeed(1); setIsPlaying(true); setPreset("studio"); setWireframe(false); setShowGrid(true); setShowStars(true); }}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg bg-secondary border border-border/50 text-muted-foreground hover:text-foreground transition-all active:scale-[0.97]"
          >
            <RotateCcw className="w-3 h-3" />
            Reset
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="rounded-xl border border-border/50 overflow-hidden bg-[oklch(0.06_0.005_240)]" style={{ height: 480 }}>
        <Canvas
          shadows
          camera={{ position: [0, 2, 8], fov: 50 }}
          gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}
        >
          <Suspense fallback={<Loader />}>
            <Scene
              preset={preset}
              wireframe={wireframe}
              speed={isPlaying ? speed : 0}
              showGrid={showGrid}
              showStars={showStars}
            />
          </Suspense>
        </Canvas>
      </div>

      {/* Geometry legend */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "BoxGeometry", color: "#8b5cf6", hook: "useFrame" },
          { label: "SphereGeometry", color: "#06b6d4", hook: "Float + MeshDistortMaterial" },
          { label: "TorusGeometry", color: "#f59e0b", hook: "MeshWobbleMaterial" },
          { label: "OctahedronGeometry", color: "#10b981", hook: "useFrame + sin" },
        ].map(({ label, color, hook }) => (
          <div key={label} className="rounded-lg border border-border/50 bg-secondary/20 px-3 py-2.5">
            <div className="flex items-center gap-2 mb-1">
              <div className="w-3 h-3 rounded-sm" style={{ background: color }} />
              <span className="text-xs font-semibold text-foreground">{label}</span>
            </div>
            <span className="text-[10px] font-mono text-muted-foreground">{hook}</span>
          </div>
        ))}
      </div>

      {/* Code */}
      <CodeSnippet code={SCENE_CODE} language="typescript" title="Scene.tsx" maxHeight="380px" />
    </div>
  );
}

function ToggleButton({
  label,
  active,
  onClick,
}: {
  label: string;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-2.5 py-1 text-xs rounded-md font-medium transition-all duration-150",
        active
          ? "bg-primary/15 text-primary border border-primary/30"
          : "bg-secondary/30 text-muted-foreground border border-border/50 hover:text-foreground"
      )}
    >
      {label}
    </button>
  );
}
