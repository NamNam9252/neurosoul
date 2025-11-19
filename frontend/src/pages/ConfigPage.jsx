import React, { useState, useEffect, useRef } from 'react';
import { ChevronRight, Sparkles, Copy as CopyIcon, Check, Terminal, Cpu } from 'lucide-react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { Link } from 'react-router-dom';

// --- NEW 3D AVATAR PREVIEW COMPONENT ---
const AvatarPreview = ({ selectedAvatar }) => {
  const mountRef = useRef(null);
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const cameraRef = useRef(null);
  const controlsRef = useRef(null);
  const modelRef = useRef(null);
  const rafRef = useRef(null);

  // Safe dispose helper for meshes/materials/geometries
  const disposeObject = (obj) => {
    obj.traverse((child) => {
      if (child.isMesh) {
        if (child.geometry) {
          child.geometry.dispose();
        }
        if (child.material) {
          // material can be an array
          if (Array.isArray(child.material)) {
            child.material.forEach((m) => {
              if (m.map) m.map.dispose();
              m.dispose();
            });
          } else {
            if (child.material.map) child.material.map.dispose();
            child.material.dispose();
          }
        }
      }
    });
  };

  const removeCurrentModel = () => {
    if (modelRef.current && sceneRef.current) {
      sceneRef.current.remove(modelRef.current);
      try {
        disposeObject(modelRef.current);
      } catch (e) {
        // defensive: some models have no disposable resources
        // eslint-disable-next-line no-console
        console.warn('Error disposing previous model', e);
      }
      modelRef.current = null;
    }
  };

  // GLB model loader
  const loadGLBModel = (modelPath) => {
    const loader = new GLTFLoader();
    loader.load(
      modelPath,
      (gltf) => {
        removeCurrentModel();
        const model = gltf.scene || gltf.scenes?.[0];
        if (!model) {
          console.error('GLTF: no scene found in model:', modelPath);
          return;
        }

        // Compute bounding box to center and scale
        const box = new THREE.Box3().setFromObject(model);
        const size = box.getSize(new THREE.Vector3());
        const center = box.getCenter(new THREE.Vector3());

        // Reposition so feet are at y=0
        model.position.x -= center.x;
        model.position.z -= center.z;
        // Place feet at ground (use box.min.y)
        model.position.y -= box.min.y;

        // Scale to a good size for the camera
        const maxDim = Math.max(size.x || 1, size.y || 1, size.z || 1);
        const scale = 2.2 / maxDim; // tweakable
        model.scale.setScalar(scale);

        // Ensure the model casts/receives shadows if desired
        model.traverse((child) => {
          if (child.isMesh) {
            child.castShadow = false;
            child.receiveShadow = false;
          }
        });

        sceneRef.current.add(model);
        modelRef.current = model;
      },
      undefined,
      (error) => {
        // eslint-disable-next-line no-console
        console.error('Error loading GLB model:', error);
      }
    );
  };

  // Load model when selectedAvatar changes
  useEffect(() => {
    // Do not change file names — using as-is per your request
    removeCurrentModel();
    if (selectedAvatar === 'titan') {
      loadGLBModel('/models/64f1a714fe61576b46f27ca2.glb');
    } else {
      loadGLBModel('/models/6911fea07cb88ac8fb385055.glb');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedAvatar]);

  // Three.js init (runs once)
  useEffect(() => {
    const mount = mountRef.current;
    if (!mount) return;

    // Scene
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    // Camera
    const camera = new THREE.PerspectiveCamera(45, mount.clientWidth / mount.clientHeight, 0.1, 100);
    camera.position.set(0, 1.4, 3.2);
    cameraRef.current = camera;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setClearColor(0x000000, 0); // transparent background
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(mount.clientWidth, mount.clientHeight);
    renderer.outputEncoding = THREE.sRGBEncoding;
    rendererRef.current = renderer;
    mount.appendChild(renderer.domElement);

    // Controls
    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.enableZoom = false;
    controls.target.set(0, 1.1, 0);
    controls.update();
    controlsRef.current = controls;

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const hemiLight = new THREE.HemisphereLight(0xffffff, 0x222233, 1.2);
    hemiLight.position.set(0, 10, 0);
    scene.add(hemiLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight.position.set(2, 8, 5);
    dirLight.castShadow = false;
    scene.add(dirLight);

    const backLight = new THREE.DirectionalLight(0x88aaff, 0.7);
    backLight.position.set(-2, 4, -5);
    scene.add(backLight);

    // Animation loop
    const animate = () => {
      rafRef.current = requestAnimationFrame(animate);
      controls.update();
      if (modelRef.current) {
        modelRef.current.rotation.y += 0.0035;
      }
      renderer.render(scene, camera);
    };
    animate();

    // Resize handler
    const handleResize = () => {
      const el = mountRef.current;
      if (!el || !cameraRef.current || !rendererRef.current) return;
      cameraRef.current.aspect = el.clientWidth / el.clientHeight;
      cameraRef.current.updateProjectionMatrix();
      rendererRef.current.setSize(el.clientWidth, el.clientHeight);
    };
    window.addEventListener('resize', handleResize);

    // Cleanup on unmount
    return () => {
      window.removeEventListener('resize', handleResize);
      if (rafRef.current) cancelAnimationFrame(rafRef.current);

      // Remove and dispose model
      removeCurrentModel();

      // Dispose controls
      if (controlsRef.current) {
        try {
          controlsRef.current.dispose();
        } catch (e) {
          // ignore
        }
        controlsRef.current = null;
      }

      // Dispose renderer
      if (rendererRef.current) {
        try {
          rendererRef.current.forceContextLoss();
        } catch (e) {
          // ignore
        }
        if (mount && rendererRef.current.domElement && mount.contains(rendererRef.current.domElement)) {
          mount.removeChild(rendererRef.current.domElement);
        }
        try {
          rendererRef.current.dispose();
        } catch (e) {
          // ignore
        }
        rendererRef.current = null;
      }

      // Clear scene
      if (sceneRef.current) {
        try {
          sceneRef.current.clear();
        } catch (e) {
          // ignore
        }
        sceneRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return <div ref={mountRef} className="w-full h-full min-h-[300px] md:min-h-full rounded-2xl cursor-grab active:cursor-grabbing" />;
};

const ConfigPage = ({ isDarkMode = true }) => {
  const [selectedAvatar, setSelectedAvatar] = useState('titan');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGenerated, setIsGenerated] = useState(false);
  const [copied, setCopied] = useState(false);
  const [systemPrompt, setSystemPrompt] = useState('');

  useEffect(() => {
    setSystemPrompt(
      `YOU ARE ${selectedAvatar === 'titan' ? 'TITAN-7' : 'VALKYRIE'}, AN ELITE TACTICAL ADVISOR AI. YOUR MISSION IS TO ASSIST USERS WITH EXTREME PRECISION AND SPEED. MAINTAIN A PROFESSIONAL, SLIGHTLY FUTURISTIC TONE.`
    );
  }, [selectedAvatar]);

  const theme = {
    bg: isDarkMode ? 'bg-[#0A0A0F]' : 'bg-gray-50',
    text: isDarkMode ? 'text-gray-100' : 'text-gray-900',
    textMuted: isDarkMode ? 'text-gray-400' : 'text-gray-600',
    border: isDarkMode ? 'border-white/10' : 'border-gray-200',
    cardBg: isDarkMode ? 'bg-black/40 backdrop-blur-xl' : 'bg-white/80 backdrop-blur-xl',
    inputBg: isDarkMode ? 'bg-[#13131A]' : 'bg-white',
  };

  const getModelPath = () =>
        selectedAvatar === "titan"
            ? "/models/64f1a714fe61576b46f27ca2.glb"
            : "/models/6911fea07cb88ac8fb385055.glb";

  const handleGenerate = () => {
    setIsGenerating(true);
    localStorage.setItem("model", getModelPath());
    localStorage.setItem("sys_prompt", systemPrompt);
    window.location.href = "/bot";
    setTimeout(() => {
      setIsGenerating(false);
      setIsGenerated(true);
      
    }, 2000);
  };

  const handleCopy = () => {
    const scriptText = `<script src="https://cdn.neurosoul.ai/v2/loader.js" data-api-key="NS_${selectedAvatar === 'titan' ? 'TTN7' : 'VLK9'}_9942_XKV2" data-manifestation="${selectedAvatar.toUpperCase()}"></script>`;
    navigator.clipboard.writeText(scriptText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const glowClass = isDarkMode ? 'shadow-[0_0_20px_rgba(139,92,246,0.15)]' : 'shadow-xl';

  return (
    <div className={`min-h-screen w-full ${theme.bg} ${theme.text} font-sans transition-colors duration-500 pt-24 pb-12 px-4 sm:px-6 lg:px-8 flex justify-center`}>
      <div className="max-w-7xl w-full mx-auto flex flex-col md:flex-row gap-8">
        {/* LEFT COLUMN - Customization */}
        <div className="w-full md:w-5/12 flex flex-col">
          <div className={`flex-1 p-6 md:p-8 rounded-3xl border ${theme.border} ${theme.cardBg} ${glowClass} transition-all duration-300`}>
            <h2 className="text-2xl font-bold mb-6 flex items-center">
              <Sparkles className="w-6 h-6 text-violet-500 mr-3" />
              <span className="bg-clip-text text-transparent bg-gradient-to-r from-white to-violet-200">Customize Your Soul</span>
            </h2>

            {/* 1. Avatar Selection */}
            <div className="mb-8">
              <label className={`block text-sm font-semibold uppercase tracking-wider mb-4 ${theme.textMuted}`}>Select Class Archetype</label>
              <div className="grid grid-cols-2 gap-4">
                <AvatarOption
                  name="TITAN-7"
                  type="Heavy Vanguard"
                  icon={<TitanHelmet className="w-12 h-12" />}
                  color="from-blue-600 to-cyan-500"
                  accentColor="cyan"
                  isSelected={selectedAvatar === 'titan'}
                  onClick={() => setSelectedAvatar('titan')}
                  isDarkMode={isDarkMode}
                  theme={theme}
                />
                <AvatarOption
                  name="VALKYRIE"
                  type="Stealth Operative"
                  icon={<ValkyrieVisor className="w-12 h-12" />}
                  color="from-fuchsia-600 to-pink-500"
                  accentColor="fuchsia"
                  isSelected={selectedAvatar === 'valkyrie'}
                  onClick={() => setSelectedAvatar('valkyrie')}
                  isDarkMode={isDarkMode}
                  theme={theme}
                />
              </div>
            </div>

            {/* 2. System Prompt */}
            <div className="mb-8 flex-1 flex flex-col">
              <label className={`block text-sm font-semibold uppercase tracking-wider mb-4 ${theme.textMuted}`}>Core Directive (System Prompt)</label>
              <div className="relative flex-1">
                <textarea
                  className={`w-full h-48 md:h-64 p-4 rounded-xl resize-none font-mono text-sm border ${theme.border} ${theme.inputBg} focus:ring-2 focus:ring-violet-500 focus:border-transparent outline-none transition-all duration-200 ${isDarkMode ? 'text-violet-100 placeholder-violet-800/50' : 'text-gray-800 placeholder-gray-400'}`}
                  placeholder="// Define your soul's personality..."
                  value={systemPrompt}
                  onChange={(e) => setSystemPrompt(e.target.value)}
                />
                <div className={`absolute bottom-4 right-4 text-xs ${theme.textMuted} bg-black/20 px-2 py-1 rounded-md backdrop-blur-md`}>
                  {systemPrompt.length} / 2048 tokens
                </div>
              </div>
            </div>

            {/* Generate Button */}
            <button onClick={handleGenerate} disabled={isGenerating} className="relative group w-full">
              <div className={`absolute -inset-0.5 bg-gradient-to-r from-violet-600 to-cyan-500 rounded-xl blur opacity-60 group-hover:opacity-100 transition duration-200 ${isGenerating ? 'animate-pulse' : ''}`} />
              <div className="relative flex items-center justify-center px-8 py-4 bg-black rounded-xl leading-none transition-all duration-200 group-active:scale-[0.98]">
                {isGenerating ? (
                  <div className="flex items-center gap-2 text-white font-bold">
                    <Cpu className="w-5 h-5 animate-spin" />
                    Synthesizing Soul...
                  </div>
                ) : (
                  <>
                    <span className="text-white font-bold text-lg mr-2">Initialize Sequence</span>
                    <ChevronRight className="w-5 h-5 text-cyan-400 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </div>
            </button>
            
          </div>
        </div>

        {/* RIGHT COLUMN - Output/Preview */}
        <div className="w-full md:w-7/12 flex flex-col">
          <div className={`flex-1 p-6 md:p-8 rounded-3xl border ${theme.border} ${theme.cardBg} ${glowClass} relative overflow-hidden flex flex-col`}>
            {/* Header */}
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold flex items-center">
                <Terminal className="w-6 h-6 text-cyan-500 mr-3" />
                <span className={theme.text}>{isGenerated ? 'Deployment Vector' : 'Live Manifestation'}</span>
              </h2>
              {isGenerated && (
                <span className="flex items-center px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold border border-emerald-500/20">
                  <span className="relative flex h-2 w-2 mr-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                  </span>
                </span>
              )}
            </div>

            {/* Content Area */}
            <div className={`flex-1 rounded-2xl border ${theme.border} bg-black/50 overflow-hidden relative flex items-center justify-center`}>
              {!isGenerated ? (
                /* --- LIVE PREVIEW --- */
                <AvatarPreview selectedAvatar={selectedAvatar} />
              ) : (
                /* Generated Code State */
                <div className="w-full h-full p-0 flex flex-col animate-in fade-in zoom-in duration-500">
                  <div className="flex items-center px-4 py-3 border-b border-white/10 bg-[#1E1E2E]">
                    <div className="flex space-x-2 mr-4">
                      <div className="w-3 h-3 rounded-full bg-red-500/50" />
                      <div className="w-3 h-3 rounded-full bg-yellow-500/50" />
                      <div className="w-3 h-3 rounded-full bg-green-500/50" />
                    </div>
                    <div className="text-xs text-gray-400 font-mono flex-1 text-center mr-12">index.html</div>
                  </div>
                  <div className="flex-1 p-6 overflow-auto font-mono text-sm leading-relaxed text-left bg-[#0D0D15]">
                    <div className="text-gray-500 select-none float-left mr-4 text-right">1<br />2<br />3<br />4<br />5<br />6<br />7<br />8</div>
                    <div className="text-blue-300">
                      <span className="text-gray-500">&lt;!-- NeuroSoul Containment Field --&gt;</span><br />
                      <span className="text-pink-400">&lt;div</span> <span className="text-green-400">id</span>=<span className="text-yellow-300">"neurosoul-root"</span><span className="text-pink-400">&gt;&lt;/div&gt;</span><br /><br />
                      <span className="text-gray-500">&lt;!-- Neural Uplink Script --&gt;</span><br />
                      <span className="text-pink-400">&lt;script</span><br />
                      &nbsp;&Dagger;&nbsp;<span className="text-green-400">src</span>=<span className="text-yellow-300">"https://cdn.neurosoul.ai/v2/loader.js"</span><br />
                      &nbsp;&Dagger;&nbsp;<span className="text-green-400">data-api-key</span>=<span className="text-yellow-300">"NS_{selectedAvatar === 'titan' ? 'TTN7' : 'VLK9'}_9942_XKV2"</span><br />
                      &nbsp;&Dagger;&nbsp;<span className="text-green-400">data-manifestation</span>=<span className="text-yellow-300">"{selectedAvatar.toUpperCase()}"</span><br />
                      <span className="text-pink-400">&gt;&lt;/script&gt;</span>
                    </div>
                  </div>
                  <div className={`p-4 border-t ${theme.border} ${theme.cardBg} flex justify-between items-center`}>
                    <span className={`text-xs ${theme.textMuted}`}>Keep this key secret.</span>
                    <button onClick={handleCopy} className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all ${copied ? 'bg-emerald-500/20 text-emerald-400' : 'bg-violet-500 hover:bg-violet-600 text-white'}`}>
                      {copied ? <Check className="w-4 h-4" /> : <CopyIcon className="w-4 h-4" />}
                      {copied ? 'Copied' : 'Copy Snippet'}
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const AvatarOption = ({ name, type, icon, color, accentColor, isSelected, onClick, isDarkMode, theme }) => {
  // Provide a small map for accentColor to a subtle rgba overlay
  const accentMap = {
    cyan: 'rgba(34, 211, 238, 0.12)', // cyan-400-ish
    fuchsia: 'rgba(233, 30, 99, 0.12)', // fuchsia-ish
  };
  const accentStyle = { background: accentMap[accentColor] || 'rgba(255,255,255,0.06)' };

  return (
    <button
      onClick={onClick}
      className={`relative p-4 rounded-2xl border-2 text-left transition-all duration-300 group overflow-hidden ${isSelected ? `border-transparent bg-[#1A1A24]` : `border-transparent ${isDarkMode ? 'bg-white/5 hover:bg-white/10' : 'bg-gray-100 hover:bg-gray-200'}`}`}
    >
      {isSelected && (
        <div className={`absolute inset-0 border-2 rounded-2xl bg-gradient-to-br ${color} opacity-100`} style={{ mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)', WebkitMaskComposite: 'xor', padding: '2px' }}>
          <div className={`absolute inset-0 bg-gradient-to-br ${color} opacity-20 blur-md`} />
        </div>
      )}
      <div className="relative z-10 flex flex-col h-full">
        <div className={`w-full aspect-square rounded-xl mb-3 flex items-center justify-center bg-gradient-to-br ${color} text-white shadow-lg overflow-hidden relative`}>
          <div className="absolute inset-0 mix-blend-overlay" style={accentStyle}></div>
          <div className="transition-transform duration-300 group-hover:scale-110">
            {icon}
          </div>
        </div>
        <h3 className={`font-bold ${theme.text}`}>{name}</h3>
        <p className={`text-xs ${theme.textMuted} uppercase tracking-wider font-semibold`}>{type}</p>
        <div className={`absolute top-4 right-4 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${isSelected ? `border-transparent bg-gradient-to-r ${color} scale-100` : 'border-gray-600 scale-90 opacity-50'}`}>
          {isSelected && <Check className="w-3 h-3 text-white" />}
        </div>
      </div>
    </button>
  );
};

// --- CUSTOM GAMING AVATAR SVGS ---

// Masculine/Heavy Archetype (Titan)
const TitanHelmet = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M12 2L4 6V11C4 15.5 7 19.5 12 22C17 19.5 20 15.5 20 11V6L12 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M4.5 11H19.5" stroke="currentColor" strokeWidth="1.5" className="opacity-50" />
    <path d="M9 11V7H15V11" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.2" />
    <path d="M12 15V22" stroke="currentColor" strokeWidth="1.5" />
    <path d="M9 18H15" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

// Feminine/Stealth Archetype (Valkyrie)
const ValkyrieVisor = ({ className }) => (
  <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M12 3C6.5 3 3 8.5 3 13C3 17.5 6.5 21 12 21C17.5 21 21 17.5 21 13C21 8.5 17.5 3 12 3Z" stroke="currentColor" strokeWidth="1.5" />
    <path d="M3 13C3 13 7 16 12 16C17 16 21 13 21 13" stroke="currentColor" strokeWidth="2" fill="currentColor" fillOpacity="0.1" />
    <path d="M12 3V8" stroke="currentColor" strokeWidth="1.5" />
    <circle cx="9" cy="11" r="1.5" fill="currentColor" />
    <circle cx="15" cy="11" r="1.5" fill="currentColor" />
    <path d="M7 8L5 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="opacity-70" />
    <path d="M17 8L19 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="opacity-70" />
  </svg>
);

export default ConfigPage;
