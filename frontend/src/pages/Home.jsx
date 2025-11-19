import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Brain, MessageSquare, Shield, Zap, ChevronRight, Building2, Briefcase, User, ArrowRight, Menu, X, Sun, Moon } from 'lucide-react';

const Home = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const heroCanvasRef = useRef(null);

  // Three.js Neural Sphere Effect
  useEffect(() => {
    if (!heroCanvasRef.current) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    const renderer = new THREE.WebGLRenderer({
      canvas: heroCanvasRef.current,
      alpha: true,
      antialias: true
    });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    // Particles
    const particlesGeometry = new THREE.BufferGeometry();
    const particlesCount = 5000;
    const posArray = new Float32Array(particlesCount * 3);

    for(let i = 0; i < particlesCount * 3; i++) {
      posArray[i] = (Math.random() - 0.5) * 5;
    }

    particlesGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));

    // Material - adaptive color based on mode
    const particlesMaterial = new THREE.PointsMaterial({
      size: 0.005,
      color: isDarkMode ? '#8b5cf6' : '#6d28d9', // Violet-500 (dark mode) vs Violet-700 (light mode)
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });

    // Mesh
    const particlesMesh = new THREE.Points(particlesGeometry, particlesMaterial);
    scene.add(particlesMesh);

    camera.position.z = 2;

    // Mouse interaction
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    const onDocumentMouseMove = (event) => {
      mouseX = (event.clientX - windowHalfX);
      mouseY = (event.clientY - windowHalfY);
    };

    document.addEventListener('mousemove', onDocumentMouseMove);

    // Resize handler
    const handleResize = () => {
        if (!heroCanvasRef.current) return;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    };
    window.addEventListener('resize', handleResize);

    // Animation Loop
    let animationFrameId;
    const clock = new THREE.Clock();
    const animate = () => {
      targetX = mouseX * .001;
      targetY = mouseY * .001;

      const elapsedTime = clock.getElapsedTime();

      particlesMesh.rotation.y = .1 * elapsedTime;
      particlesMesh.rotation.x += .05 * (targetY - particlesMesh.rotation.x);
      particlesMesh.rotation.y += .05 * (targetX - particlesMesh.rotation.y);

      renderer.render(scene, camera);
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    // Cleanup
    return () => {
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('mousemove', onDocumentMouseMove);
      cancelAnimationFrame(animationFrameId);
      particlesGeometry.dispose();
      particlesMaterial.dispose();
      renderer.dispose();
    };
  }, [isDarkMode]); // Re-run effect when isDarkMode changes to update particle color

  const theme = {
    bg: isDarkMode ? 'bg-[#0A0A0F]' : 'bg-gray-50',
    navBg: isDarkMode ? 'bg-[#0A0A0F]/80' : 'bg-white/80',
    text: isDarkMode ? 'text-gray-100' : 'text-gray-900',
    textMuted: isDarkMode ? 'text-gray-400' : 'text-gray-600',
    border: isDarkMode ? 'border-white/5' : 'border-gray-200',
    cardBg: isDarkMode ? 'bg-white/5' : 'bg-white',
    cardHoverBorder: isDarkMode ? 'hover:border-violet-500/50' : 'hover:border-violet-500',
    gradientOverlay: isDarkMode ? 'via-[#0A0A0F]/80 to-[#0A0A0F]' : 'via-gray-50/80 to-gray-50',
    heroOverlay: isDarkMode ? 'from-transparent via-[#0A0A0F]/60 to-[#0A0A0F]' : 'from-transparent via-gray-50/60 to-gray-50',
    footerBg: isDarkMode ? 'bg-[#08080C]' : 'bg-gray-900', // Keep footer dark for contrast or change to gray-100
  };

  return (
    <div className={`min-h-screen ${theme.bg} ${theme.text} font-sans overflow-x-hidden selection:bg-violet-500/30 transition-colors duration-300`}>
      {/* Navigation */}
      <nav className={`fixed top-0 w-full z-50 ${theme.navBg} backdrop-blur-md border-b ${theme.border} transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              {/* <Brain className="h-8 w-8 text-violet-500 mr-2" /> */}
              <img src="icon.png" alt="" className='h-8 w-8 mr-5'/>
              <span className="text-xl font-bold tracking-tighter bg-clip-text text-transparent bg-gradient-to-r from-violet-600 to-violet-400">
                NeuroSoul
              </span>
            </div>

            {/* Desktop Nav */}
            <div className="hidden md:flex items-center space-x-8">
              <a href="#features" className={`text-sm ${theme.textMuted} hover:text-violet-500 transition-colors`}>Features</a>
              <a href="#solutions" className={`text-sm ${theme.textMuted} hover:text-violet-500 transition-colors`}>Solutions</a>
              <a href="#pricing" className={`text-sm ${theme.textMuted} hover:text-violet-500 transition-colors`}>Pricing</a>

             

              <button className="relative group px-5 py-2 text-sm font-bold text-white rounded-lg overflow-hidden transition-all duration-300 ease-out hover:scale-105 active:scale-95">
                <span className="absolute inset-0 w-full h-full bg-gradient-to-br from-violet-600 via-fuchsia-500 to-blue-600 group-hover:from-violet-500 group-hover:via-fuchsia-400 group-hover:to-blue-500 transition-all duration-300"></span>
                <span className="absolute bottom-0 right-0 block w-64 h-64 mb-32 mr-4 transition duration-500 origin-bottom-left transform rotate-45 translate-x-24 bg-pink-500 opacity-30 group-hover:rotate-90 ease"></span>
                <span className="relative">
                    <a href="/config">Get Started</a></span>
              </button>
            </div>

            {/* Mobile Menu Button & Theme Toggle */}
            <div className="md:hidden flex items-center gap-4">
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={`p-2 rounded-full ${isDarkMode ? 'bg-white/10 text-yellow-400' : 'bg-gray-200 text-gray-700'} transition-colors`}
              >
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className={`${theme.textMuted} hover:text-violet-500`}>
                {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav */}
        {isMenuOpen && (
          <div className={`md:hidden ${theme.bg} border-b ${theme.border}`}>
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
              <a href="#features" className={`block px-3 py-2 text-base font-medium ${theme.textMuted} hover:text-violet-500`}>Features</a>
              <a href="#solutions" className={`block px-3 py-2 text-base font-medium ${theme.textMuted} hover:text-violet-500`}>Solutions</a>
              <a href="#pricing" className={`block px-3 py-2 text-base font-medium ${theme.textMuted} hover:text-violet-500`}>Pricing</a>
              <button className="w-full mt-4 px-5 py-3 text-center font-bold text-white bg-gradient-to-r from-violet-600 to-blue-500 rounded-lg">
                <a href="/config">
                Get Started
                </a>
                
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">
        {/* Background Image Container */}
        <div className="absolute inset-0 z-0">
            {/* REPLACE THE SRC BELOW WITH YOUR ACTUAL AVATAR IMAGE URL */}
            <img
                src="https://canada1.discourse-cdn.com/flex035/uploads/threejs/original/3X/4/7/476b4d213bc44e5d99ed9b8fb318090b778ea2c9.jpeg"
                alt="3D Avatars Background"
                className="w-full h-full object-cover object-center scale-105 animate-[slowZoom_20s_ease-in-out_infinite_alternate]"
            />
             {/* Gradient Overlay for readability - adapts to theme */}
            <div className={`absolute inset-0 bg-gradient-to-b ${theme.heroOverlay} transition-colors duration-500`} />
             {/* Additional dark overlay for better text contrast if needed */}
            <div className={`absolute inset-0 bg-black/40 ${isDarkMode ? 'opacity-50' : 'opacity-20'}`} />
        </div>


        {/* Three.js Canvas Background - layered on top for depth */}
        <canvas
          ref={heroCanvasRef}
          className="absolute inset-0 z-10 opacity-40 pointer-events-none mix-blend-screen"
        />

        <div className="relative z-20 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-32 text-center">
            <div className={`inline-flex items-center px-3 py-1 rounded-full border border-violet-500/30 bg-violet-500/20 text-violet-300 text-sm mb-8 backdrop-blur-md shadow-lg`}>
              <SparklesIcon className="w-4 h-4 mr-2" />
              Next-Gen Interaction Engine
            </div>
            <h1 className={`text-5xl md:text-7xl font-extrabold tracking-tight leading-tight mb-8 text-white drop-shadow-lg`}>
              More than just text. <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-blue-400 to-violet-400 animate-gradient-x">Meet face-to-face.</span>
            </h1>
            <p className={`text-xl md:text-2xl text-gray-200 mb-12 max-w-3xl mx-auto drop-shadow-md`}>
              Elevate your customer experience with hyper-realistic, AI-powered 3D avatars that can see, hear, and emote in real-time directly in the browser.
            </p>
            <div className="flex justify-center"> {/* Centering the button */}
              {/* GAMING STYLE PRIMARY BUTTON */}
              <button className="relative group">
                <div className="absolute -inset-1 bg-gradient-to-r from-violet-600 via-fuchsia-500 to-blue-600 rounded-2xl blur opacity-70 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-pulse-slow"></div>
                <div className="relative px-8 py-4 bg-black ring-1 ring-white/10 rounded-2xl leading-none flex items-center space-x-2 transition-all duration-200 group-hover:scale-[1.02] active:scale-[0.98]">
                  <span className="text-white font-bold text-lg group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-violet-200 group-hover:to-blue-200 transition-all duration-200">
                    Get Started
                  </span>
                  <ArrowRight className="w-5 h-5 text-violet-400 group-hover:text-blue-400 group-hover:translate-x-1 transition-all duration-200" />
                </div>
              </button>
            </div>
        </div>
      </section>

      {/* Social Proof Logos */}
      <div className={`relative z-20 border-y ${theme.border} ${isDarkMode ? 'bg-black/40' : 'bg-white/40'} backdrop-blur-md py-8 transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className={`text-center text-sm font-medium ${theme.textMuted} uppercase tracking-widest mb-6`}>Trusted by forward-thinking companies</p>
          <div className={`flex justify-center items-center flex-wrap gap-12 opacity-60 grayscale hover:grayscale-0 transition-all duration-500 ${isDarkMode ? '' : 'invert-[.2] contrast-150'}`}>
             <div className={`text-2xl font-bold ${theme.text}`}>NEXUS<span className="text-violet-500">BANK</span></div>
             <div className={`text-2xl font-bold ${theme.text} flex items-center`}>GlobalConsult</div>
             <div className={`text-2xl font-bold ${theme.text}`}>Innovate<span className="font-light">Labs</span></div>
             <div className={`text-2xl font-bold ${theme.text} tracking-widest`}>VANGUARD</div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <section id="features" className={`py-24 relative z-20 ${theme.bg} transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className={`text-3xl md:text-5xl font-bold mb-4 ${theme.text}`}>Beyond the Text Box.</h2>
            <p className={`${theme.textMuted} max-w-2xl mx-auto text-lg`}>
              We don't just process text; we simulate human connection through immersive 3D presence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <FeatureCard
              theme={theme}
              isDarkMode={isDarkMode}
              icon={<Brain className="w-8 h-8 text-violet-500" />}
              title="Cognitive Empathy"
              description="Our avatars use advanced NLP to detect sentiment and adjust their 3D facial expressions and tone in real-time."
            />
            <FeatureCard
              theme={theme}
              isDarkMode={isDarkMode}
              icon={<Zap className="w-8 h-8 text-blue-500" />}
              title="Real-time 3D Rendering"
              description="Lightweight, browser-based 3D models that load instantly without slowing down your site."
            />
            <FeatureCard
              theme={theme}
              isDarkMode={isDarkMode}
              icon={<Shield className="w-8 h-8 text-emerald-500" />}
              title="Enterprise Grade Security"
              description="Bank-level encryption for all conversations. GDPR and SOC2 compliant for sensitive advisory roles."
            />
          </div>
        </div>
      </section>

      {/* Use Cases Section */}
      <section id="solutions" className={`py-24 relative z-20 transition-colors duration-300 ${isDarkMode ? 'bg-gradient-to-b from-[#0A0A0F] to-black' : 'bg-gradient-to-b from-gray-50 to-gray-100'}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-16">
             <span className="text-violet-500 font-semibold uppercase tracking-wider text-sm">Industries</span>
            <h2 className={`text-3xl md:text-5xl font-bold mt-2 ${theme.text}`}>Tailored for Professionals.</h2>
          </div>

          <div className="grid gap-8 lg:grid-cols-3">
            <UseCaseCard
              theme={theme}
              isDarkMode={isDarkMode}
              icon={<Building2 className="w-10 h-10 mb-4 text-blue-500" />}
              title="Banking & Fintech"
              description="Replace static FAQs with a 3D financial advisor. Guide users through complex loan applications or investment choices with a trusted, human-like face."
              tags={['Secure', 'Advisory', 'KYC Capable']}
            />
            <UseCaseCard
              theme={theme}
              isDarkMode={isDarkMode}
              icon={<Briefcase className="w-10 h-10 mb-4 text-violet-500" />}
              title="Consultancy Firms"
              description="Scale your expertise. Let a digital twin of your top consultants handle initial client discovery and strategy qualification 24/7."
              tags={['Lead Gen', 'Strategy', '24/7 Availability']}
            />
            <UseCaseCard
              theme={theme}
              isDarkMode={isDarkMode}
              icon={<User className="w-10 h-10 mb-4 text-pink-500" />}
              title="Personal Portfolios"
              description="For designers, developers, and creatives. Let visitors chat with a 3D version of you to learn about your skills, history, and availability."
              tags={['Personal Branding', 'Interactive Resume']}
            />
          </div>
        </div>
      </section>

      {/* Integration Steps */}
      <section className={`py-24 relative z-20 ${theme.bg} transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
           <div className={`relative overflow-hidden rounded-3xl p-8 md:p-16 border ${theme.border} ${isDarkMode ? 'bg-gradient-to-br from-violet-900/20 to-blue-900/10' : 'bg-white shadow-xl'}`}>
             {/* Glow effect primarily for dark mode, subtle for light */}
             <div className={`absolute top-0 right-0 -mt-24 -mr-24 w-96 h-96 rounded-full blur-3xl ${isDarkMode ? 'bg-violet-600/20' : 'bg-violet-400/10'}`} />

             <div className="relative z-10">
               <h2 className={`text-3xl md:text-4xl font-bold mb-8 ${theme.text}`}>Seamless Integration</h2>
               <div className="grid md:grid-cols-3 gap-8 text-left">
                 <Step theme={theme} number="01" title="Design Your Soul" desc="Choose appearance, voice, and personality traits to match your brand identity." />
                 <Step theme={theme} number="02" title="Train the Brain" desc="Upload your knowledge base, FAQs, and operational guidelines. Our AI learns in minutes." />
                 <Step theme={theme} number="03" title="Deploy Anywhere" desc="Copy one line of code to embed on your React, Webflow, or custom site." />
               </div>
             </div>
           </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={`py-32 relative z-20 ${theme.bg} transition-colors duration-300`}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className={`text-4xl md:text-6xl font-extrabold mb-8 tracking-tight ${theme.text}`}>
            Ready to meet your new <br/>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-500 via-blue-500 to-violet-500">Digital Ambassador?</span>
          </h2>
          <p className={`text-xl ${theme.textMuted} mb-10`}>
            Join the waiting list for early access to our beta program.
          </p>
          <div className="flex flex-col sm:max-w-md mx-auto gap-4">
            <div className="flex flex-col sm:flex-row gap-3">
               <input
                type="email"
                placeholder="Enter your work email"
                className={`flex-1 px-6 py-4 rounded-xl ${isDarkMode ? 'bg-white/5 border-white/10 text-white placeholder-gray-500' : 'bg-white border-gray-200 text-gray-900 placeholder-gray-400'} border focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all`}
               />
               <button className={`px-8 py-4 ${isDarkMode ? 'bg-white text-gray-900 hover:bg-gray-100' : 'bg-gray-900 text-white hover:bg-black'} rounded-xl font-bold transition-all duration-200`}>
                  Get Access
               </button>
            </div>
            <p className={`text-sm ${theme.textMuted}`}>No credit card required. Beta spots limited.</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={`py-12 border-t ${theme.border} relative z-20 ${theme.footerBg} transition-colors duration-300`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
          <div className="flex items-center mb-4 md:mb-0">
            {/* <Brain className="h-6 w-6 text-violet-500 mr-2" /> */}
            <img src="icon.png" alt="" className='h-6 w-6 mr-2 ' />
            <span className="text-lg font-bold text-white">NeuroSoul</span>
          </div>
          <div className="flex space-x-6 text-sm text-gray-400">
            <a href="#" className="hover:text-violet-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-violet-400 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-violet-400 transition-colors">Contact</a>
            <a href="#" className="hover:text-violet-400 transition-colors">Twitter</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

// Sub-components updated to accept theme props
const FeatureCard = ({ icon, title, description, theme, isDarkMode }) => (
  <div className={`p-8 rounded-2xl ${theme.cardBg} border ${theme.border} ${theme.cardHoverBorder} transition-all duration-300 hover:-translate-y-1 group ${!isDarkMode && 'shadow-sm hover:shadow-md'}`}>
    <div className={`mb-6 p-4 rounded-xl inline-block group-hover:scale-110 transition-transform ${isDarkMode ? 'bg-black/40' : 'bg-violet-50'}`}>
      {icon}
    </div>
    <h3 className={`text-xl font-bold mb-3 ${theme.text}`}>{title}</h3>
    <p className={`${theme.textMuted} leading-relaxed`}>
      {description}
    </p>
  </div>
);

const UseCaseCard = ({ icon, title, description, tags, theme, isDarkMode }) => (
  <div className={`flex flex-col p-8 rounded-3xl border ${theme.border} ${isDarkMode ? 'bg-gradient-to-b from-gray-900 to-black hover:border-white/20' : 'bg-white shadow-lg shadow-gray-200/50 hover:border-violet-300'} transition-all`}>
    <div>
        {icon}
        <h3 className={`text-2xl font-bold mb-4 ${theme.text}`}>{title}</h3>
        <p className={`${theme.textMuted} mb-8 leading-relaxed`}>
        {description}
        </p>
    </div>
    <div className="mt-auto flex flex-wrap gap-2">
      {tags.map((tag, index) => (
        <span key={index} className={`px-3 py-1 text-xs font-medium rounded-full ${isDarkMode ? 'bg-white/10 text-gray-300' : 'bg-gray-100 text-gray-600'}`}>
          {tag}
        </span>
      ))}
    </div>
  </div>
);

const Step = ({ number, title, desc, theme }) => (
    <div className="relative pl-12 md:pl-0">
        <div className="text-5xl font-black text-violet-500/20 mb-4 md:absolute md:-top-8 md:left-0 md:text-6xl lg:text-8xl lg:opacity-10">
            {number}
        </div>
        <h4 className={`text-xl font-bold mb-2 relative z-10 ${theme.text}`}>{title}</h4>
        <p className={`${theme.textMuted} relative z-10`}>{desc}</p>
    </div>
)

const SparklesIcon = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L12 3Z"/><path d="M5 3v4"/><path d="M19 17v4"/><path d="M3 5h4"/><path d="M17 19h4"/></svg>
)

// Add keyframes for animations
const styleSheet = document.createElement("style");
styleSheet.innerText = `
@keyframes float {
  0% { transform: translateY(0px); }
  50% { transform: translateY(-15px); }
  100% { transform: translateY(0px); }
}
@keyframes slowZoom {
  0% { transform: scale(1); }
  100% { transform: scale(1.1); }
}
@keyframes gradient-x {
  0%, 100% { background-position: 0% 50%; }
  50% { background-position: 100% 50%; }
}
.animate-gradient-x {
  background-size: 200% 200%;
  animation: gradient-x 5s ease infinite;
}
@keyframes pulse-slow {
  0%, 100% { opacity: 0.6; }
  50% { opacity: 1; }
}
.animate-pulse-slow {
  animation: pulse-slow 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
}
`;
document.head.appendChild(styleSheet);

export default Home;