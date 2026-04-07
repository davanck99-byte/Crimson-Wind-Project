import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useSpring, useTransform } from 'framer-motion';
import Particles from "react-tsparticles";
import { loadFull } from "tsparticles";
import './index.css';

const tabsData = [
  {
    id: "crimson",
    title: "LOG: CRIMSON",
    kanji: "紅",
    stampCode: "ERA_4 · SECTION_77",
    label: "SUBJECT STATUS:",
    content: "CRIMSON RONIN · COMBAT READY"
  },
  {
    id: "gear",
    title: "GEAR: ODD SWORD",
    kanji: "刀",
    stampCode: "WEAPONRY · UNIQUE",
    label: "EQUIPMENT:",
    content: "KATANA · FORGED WITH UNKNOWN RED ORE"
  },
  {
    id: "realm",
    title: "REALM: OMI DISTRICT",
    kanji: "地",
    stampCode: "AREA_CODE · 043",
    label: "LOCATION:",
    content: "OMI DISTRICT · BORDERS"
  },
  {
    id: "threat",
    title: "THREAT: RED SEEDS",
    kanji: "危",
    stampCode: "BIO-ALERT · CLASS V",
    label: "WARNING LEVEL:",
    content: "RED SEEDS DETECTED · HIGH LETHALITY"
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState(tabsData[2]); // Default to OMI DISTRICT
  const [tick, setTick] = useState(0);

  // --- Loader / Zantetsuken Sequence ---
  const [isLoaderVisible, setIsLoaderVisible] = useState(true);
  const [isSlashActive, setIsSlashActive] = useState(false);
  const [arePanesSplitting, setArePanesSplitting] = useState(false);
  const [isInterfaceReady, setIsInterfaceReady] = useState(false);
  const [isImpactFlash, setIsImpactFlash] = useState(false);

  // --- Audio Engine ---
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const ambientRef = useRef(null);
  const hoverRef = useRef(null);
  const clickRef = useRef(null);

  useEffect(() => {
    ambientRef.current = new Audio('./ambient.mp3.mpeg');
    ambientRef.current.loop = true;
    ambientRef.current.volume = 0.2;

    hoverRef.current = new Audio('./hover.wav');
    clickRef.current = new Audio('./click.wav');
  }, []);

  const handleStartExperience = () => {
    // 1. Audio Strike (ambient + click simultaneously)
    if (!audioUnlocked && ambientRef.current) {
      ambientRef.current.play().catch(e => { console.error("Ambient line fail:", e); });
      setAudioUnlocked(true);
    }
    if (clickRef.current) {
      clickRef.current.currentTime = 0;
      clickRef.current.play().catch(e => { console.error("Click line fail:", e); });
    }

    // 2. The Impact Flash & Blade Scar
    setIsSlashActive(true);
    setIsImpactFlash(true);

    // 3. Kill Impact Frame instantly
    setTimeout(() => {
      setIsImpactFlash(false);
    }, 20);

    // 4. The Split & Interface Reveal
    setTimeout(() => {
      setArePanesSplitting(true);
      
      // Let blade scar act as afterimage for 300ms
      setTimeout(() => setIsSlashActive(false), 300); 

      setIsInterfaceReady(true);

      // 5. Unmount Loader physically
      setTimeout(() => {
        setIsLoaderVisible(false);
      }, 900);
    }, 150);
  };

  const playHover = () => {
    if (audioUnlocked && hoverRef.current) {
      hoverRef.current.currentTime = 0;
      hoverRef.current.play().catch(e => {
        console.error("Hover play failed for src: ", hoverRef.current.src);
      });
    }
  };

  const playClick = () => {
    if (audioUnlocked && clickRef.current) {
      clickRef.current.currentTime = 0;
      clickRef.current.play().catch(e => {
        console.error("Click play failed for src: ", clickRef.current.src);
      });
    }
  };

  // --- Parallax Setup ---
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 150 };
  const smoothX = useSpring(mouseX, springConfig);
  const smoothY = useSpring(mouseY, springConfig);

  const bgX = useTransform(smoothX, [-1, 1], [15, -15]);
  const bgY = useTransform(smoothY, [-1, 1], [15, -15]);

  const uiX = useTransform(smoothX, [-1, 1], [-7, 7]);
  const uiY = useTransform(smoothY, [-1, 1], [-7, 7]);

  const handleMouseMove = (e) => {
    const { clientX, clientY } = e;
    const { innerWidth, innerHeight } = window;
    const x = (clientX / innerWidth) * 2 - 1;
    const y = (clientY / innerHeight) * 2 - 1;
    mouseX.set(x);
    mouseY.set(y);
  };

  // --- Particles Setup ---
  const particlesInit = useCallback(async (engine) => {
    await loadFull(engine);
  }, []);

  const particlesOptions = {
    fullScreen: { enable: false, zIndex: 5 },
    particles: {
      number: { value: 120, density: { enable: true, value_area: 800 } },
      color: { value: ["#ff2a2a", "#b30000", "#800000"] },
      shape: { type: "circle" },
      opacity: { value: 0.8, random: true, anim: { enable: false } },
      size: { value: { min: 3, max: 8 }, random: true },
      move: {
        enable: true,
        speed: { min: 0.5, max: 1.5 },
        direction: "bottom-left",
        random: true,
        straight: false,
        outModes: { default: "out" },
      }
    },
    interactivity: { events: { onHover: { enable: false }, onClick: { enable: false } } },
    detectRetina: true,
  };

  // --- Clock Setup ---
  useEffect(() => {
    const interval = setInterval(() => {
      setTick((prev) => (prev + 1) % 999);
    }, 1800);
    return () => clearInterval(interval);
  }, []);

  const seq = String(tick).padStart(3, '0');

  return (
    <>
      {/* ZANTETSUKEN LOADER OVERLAY */}
      <AnimatePresence>
        {isLoaderVisible && (
          <motion.div 
            className="fixed inset-0 z-50 overflow-hidden pointer-events-auto"
            animate={isSlashActive && !arePanesSplitting ? { x: [-5, 5, -5, 5, 0], y: [-5, 5, -5, 5, 0] } : {}}
            transition={{ duration: 0.1 }}
          >
            {/* Pane A (Top-Right) - Overlapped to 101% to prevent anti-aliasing bleeds */}
            <motion.div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ clipPath: 'polygon(0 0, 101% 0, 101% 101%)', backgroundImage: "url('/loader-bg.png')" }}
              initial={{ scale: 1, filter: 'contrast(1) hue-rotate(0deg)' }}
              animate={arePanesSplitting ? { x: '100%', y: '-100%', rotate: 5, scale: 1.1, filter: 'contrast(1.5) hue-rotate(15deg)' } : { x: '0%', y: '0%', rotate: 0, scale: 1.1, filter: 'contrast(1) hue-rotate(0deg)' }}
              transition={{ 
                scale: { duration: 10, ease: "linear" },
                x: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
                y: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
                rotate: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
                filter: { duration: 0.8 }
              }}
            />
            {/* Pane B (Bottom-Left) */}
            <motion.div 
              className="absolute inset-0 bg-cover bg-center"
              style={{ clipPath: 'polygon(0 0, 0 101%, 101% 101%)', backgroundImage: "url('/loader-bg.png')" }}
              initial={{ scale: 1, filter: 'contrast(1) hue-rotate(0deg)' }}
              animate={arePanesSplitting ? { x: '-100%', y: '100%', rotate: -5, scale: 1.1, filter: 'contrast(1.5) hue-rotate(15deg)' } : { x: '0%', y: '0%', rotate: 0, scale: 1.1, filter: 'contrast(1) hue-rotate(0deg)' }}
              transition={{ 
                scale: { duration: 10, ease: "linear" },
                x: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
                y: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
                rotate: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
                filter: { duration: 0.8 }
              }}
            />

            {/* Impact Flash Frame */}
            {isImpactFlash && (
              <div className="absolute inset-0 bg-white z-[60] pointer-events-none mix-blend-screen" />
            )}

            {/* Crimson Slash Flash Line mapping perfectly over the diagonal seam */}
            {isSlashActive && (
              <svg className="absolute inset-0 w-full h-full z-[60] pointer-events-none" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="slashGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="transparent" />
                    <stop offset="20%" stopColor="transparent" />
                    <stop offset="40%" stopColor="#ffffff" />
                    <stop offset="60%" stopColor="#ff2a2a" />
                    <stop offset="80%" stopColor="transparent" />
                    <stop offset="100%" stopColor="transparent" />
                  </linearGradient>
                </defs>
                <line 
                  x1="0" y1="0" x2="100%" y2="100%" 
                  stroke="url(#slashGrad)" 
                  strokeWidth="5" 
                  style={{ filter: "drop-shadow(0 0 6px #ffffff) drop-shadow(0 0 20px rgba(255,42,42,0.9))" }} 
                />
              </svg>
            )}

            {/* Central Start Button */}
            {!arePanesSplitting && (
              <div className="absolute inset-0 flex items-center justify-center z-20">
                <button 
                  onClick={handleStartExperience}
                  className="mono text-sm tracking-[0.4em] px-10 py-3 border border-red-900/30 bg-black/40 text-white/50 hover:bg-red-900/60 hover:text-white hover:border-red-500 transition-all duration-300 backdrop-blur-sm cursor-pointer shadow-[0_0_20px_rgba(255,42,42,0.1)] hover:shadow-[0_0_30px_rgba(255,42,42,0.3)]"
                >
                  [ START_EXPERIENCE ]
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* MAIN APPLICATION (Wrapped for Scale Reveal) */}
      <motion.div 
        id="canvas" 
        className="fixed inset-0 w-full h-full overflow-hidden bg-[#0a0608]" 
        onMouseMove={handleMouseMove}
        initial={{ scale: 1.4, opacity: 0, filter: "blur(15px)" }}
        animate={isInterfaceReady ? { scale: 1, opacity: 1, filter: "blur(0px)" } : { scale: 1.4, opacity: 0, filter: "blur(15px)" }}
        transition={{ 
          scale: { type: "spring", stiffness: 250, damping: 15, mass: 1 }, 
          opacity: { duration: 0.4, ease: "easeOut" },
          filter: { duration: 0.4, ease: "easeOut" }
        }}
      >
        
      {/* Background Image (Parallax Inverse) */}
      <motion.img
        src="/bg.png"
        alt=""
        className="absolute inset-0 w-full h-full object-cover object-[65%_center] md:object-center z-[1] will-change-transform"
        style={{ 
          scale: 1.15,
          x: bgX, y: bgY, 
          filter: "brightness(1) saturate(1.2) sepia(0.18)" 
        }}
      />

      {/* Momiji Particles Layer */}
      <Particles 
        id="tsparticles" 
        init={particlesInit} 
        options={particlesOptions} 
        className="absolute inset-0 w-full h-full z-10 pointer-events-none blur-[1px]" 
      />

      {/* Radial vignette */}
      <div 
        className="absolute inset-0 w-full h-full z-[6] pointer-events-none" 
        style={{ background: "radial-gradient(ellipse 70% 70% at 50% 50%, transparent 20%, rgba(4,2,14,0.55) 65%, rgba(2,1,10,0.88) 100%)" }}
      />

      {/* Crimson top-left atmospheric bleed */}
      <div 
        className="absolute top-0 left-0 w-[35%] h-[35%] z-[7] pointer-events-none" 
        style={{ background: "radial-gradient(ellipse at top left, rgba(180,10,10,0.12) 0%, transparent 70%)" }}
      />

      {/* FOREGROUND UI CONTAINER (Parallax Sync) */}
      <motion.div 
        className="absolute inset-0 w-full h-full pointer-events-none z-20 will-change-transform"
        style={{ x: uiX, y: uiY }}
      >
        {/* LEDGER MARGIN — TOP */}
        <div className="border-reveal mono absolute top-[20px] left-0 right-0 border-t border-white/10 pointer-events-none hidden md:block">
          <div className="flex justify-between px-7 pt-1">
            <span className="text-[9px] text-white/30 tracking-[0.16em]">
              MIST DENSITY: 88%
            </span>
            <span className="text-[9px] text-white/20 tracking-[0.12em]">
              WIND: SW · {seq}Hz · COMBAT PROTOCOL ACTIVE
            </span>
            <span className="text-[9px] text-white/30 tracking-[0.16em]">
              REC● FRAME_{tick}
            </span>
          </div>
        </div>

        {/* LEDGER MARGIN — BOTTOM */}
        <div className="border-reveal mono absolute bottom-[20px] left-0 right-0 border-b border-white/10 pointer-events-none hidden md:block">
          <div className="flex justify-between px-7 pb-1">
            <span className="text-[9px] text-white/30 tracking-[0.16em]">
              STATUS: FIELD SURVEILLANCE · LVL-4 CLEARANCE
            </span>
            <span className="text-[9px] text-[#ff2a2a]/45 tracking-[0.12em]">
              ▲ THREAT LEVEL: CRITICAL ▲
            </span>
            <span className="text-[9px] text-white/30 tracking-[0.16em]">
              COORD: 35.0116°N · 135.7681°E
            </span>
          </div>
        </div>

        {/* BOTTOM-LEFT COLUMN — Hero Title + Tactical Log */}
        <div className="log-reveal tactical-float absolute left-7 bottom-11 flex flex-col gap-0 max-w-[260px] pointer-events-none">
          
          {/* Pre-title label */}
          <div className="subtitle-reveal mono text-[8.5px] tracking-[0.45em] text-[#c8af8c]/40 uppercase mb-2.5">
            [ AN ECHOES EXPERIENCE ]
          </div>

          {/* Main title */}
          <motion.h1 
            className="title-reveal fell text-5xl md:text-[clamp(30px,4.2vw,58px)] text-[#f0e4d2]/95 tracking-[0.18em] leading-[1.05] uppercase font-normal mb-0" 
            style={{ textShadow: "0 2px 32px rgba(0,0,0,0.9), 0 0 50px rgba(255,42,42,0.07)" }}
            initial={{ opacity: 0, filter: "blur(8px)", scale: 1.05 }}
            animate={isInterfaceReady ? { opacity: 1, filter: "blur(0px)", scale: 1 } : { opacity: 0, filter: "blur(8px)", scale: 1.05 }}
            transition={{ delay: 0.3, duration: 0.8, ease: "easeOut" }}
          >
            Echoes of<br />
            <span className="italic text-[#ffcdb9]/95 text-[1.1em]">the Ronin</span>
          </motion.h1>

          {/* Red vertical line */}
          <div className="line-grow w-px h-[36px] my-3" style={{ background: "linear-gradient(to bottom, rgba(255,42,42,0.85), rgba(255,42,42,0.08))" }} />

          {/* "Crimson Wind" subtitle */}
          <div className="subtitle-reveal-late fell crimson-pulse text-[clamp(13px,1.6vw,20px)] text-[#ff2a2a]/80 tracking-[0.38em] uppercase italic mb-2.5">
            Crimson Wind
          </div>

          {/* CTA button */}
          <div className="subtitle-reveal-cta mb-[22px] pointer-events-auto">
            <button 
              className="cta-btn mono text-[10px] md:text-[11px] tracking-[0.2em] border border-[#ff2a2a]/30 px-5 md:px-6 py-2 md:py-2 bg-black/40 text-white/60 transition-all duration-300 hover:bg-red-900/40 hover:border-red-500 hover:tracking-widest hover:text-white cursor-pointer"
              onMouseEnter={playHover}
              onClick={playClick}
            >
              <span className="text-[#ff2a2a]/70 mr-2">▶</span>
              ENTER THE DISTRICT
              <span className="text-[#ff2a2a]/70 ml-2">▶</span>
            </button>
            <div className="mono mt-2 text-[8px] text-white/20 tracking-[0.22em]">
              WARNING: HOSTILE TERRITORY AHEAD
            </div>
          </div>

          {/* Tactical Log separator */}
          <div className="border-t border-white/10 pt-2.5 mb-1">
            <span className="fell text-[10px] text-[#c8b9a0]/45 tracking-[0.26em] uppercase">Tactical Log</span>
          </div>

          <hr className="ink-rule mb-2" />

          {/* Stamp data (Dynamic Panel) */}
          <div className="stamped mono flex flex-col gap-1.5 h-[60px]">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab.id}
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                transition={{ duration: 0.4, ease: "easeInOut" }}
                className="flex flex-col gap-1.5"
              >
                <div className="inline-flex items-center gap-1.5 border border-white/10 py-0.5 px-1.5 bg-black/30 w-fit">
                  <span className="text-[8px] text-white/30 tracking-[0.2em] uppercase">
                    {activeTab.stampCode}
                  </span>
                </div>

                <div className="text-[8px] text-[#c8b48c]/35 tracking-[0.18em] leading-[1.65] uppercase border-l-2 border-[#ff2a2a]/20 pl-2">
                  <div className="mb-px">{activeTab.label}</div>
                  <div className="text-[#d2be9b]/50 text-[8.5px]">
                    {activeTab.content}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Blinking cursor */}
          <div className="mono mt-2 text-[8.5px] text-[#ff2a2a]/35">
            &gt; AWAITING INPUT<span className="blink">_</span>
          </div>
        </div>

        {/* RIGHT EDGE / BOTTOM BAR — Brass Tabs */}
        <div className="fixed bottom-0 left-0 w-full flex flex-row justify-center pb-2 pt-2 bg-[#060202]/95 border-t border-red-900/20 md:bg-transparent md:border-none md:absolute md:right-4 md:left-auto md:top-1/2 md:bottom-auto md:-translate-y-1/2 md:w-auto md:flex-col md:gap-1 pointer-events-auto z-50 shadow-[0_-10px_40px_rgba(0,0,0,0.8)] md:shadow-none backdrop-blur-md md:backdrop-blur-none">
          {tabsData.map((tab, i) => {
            const isActive = activeTab.id === tab.id;
            return (
              <div 
                key={tab.id}
                className={`brass-tab mono tab-${i + 1} transition-all duration-300 cursor-pointer flex-1 md:flex-none flex flex-row md:flex-col items-center justify-center md:w-[38px] md:h-[108px] h-[48px] gap-1.5 md:gap-px px-2 md:px-0 mx-1 md:mx-0 md:[writing-mode:vertical-rl] md:[text-orientation:mixed] md:rotate-180 ${isActive ? 'bg-red-900/80 md:border-b border-b-[#ff2a2a]/35 md:border-b-0 md:border-l-[#ff2a2a]/50 md:border-t-[#ff2a2a]/35 md:shadow-[-4px_0_20px_rgba(255,42,42,0.25),inset_1px_0_0_rgba(255,42,42,0.15)] shadow-[0_-2px_8px_rgba(255,42,42,0.4)] before:opacity-100 text-white' : 'bg-transparent border-t border-white/5 md:border-t-0 md:border-l md:border-white/20 text-white/50 hover:bg-white/5'}`}
                onClick={() => {
                  setActiveTab(tab);
                  playClick();
                }}
                onMouseEnter={playHover}
              >
                <span className={`tab-kanji jp ${isActive ? 'text-[#ff2a2a]/70' : ''} mb-0 md:mb-[3px]`}>{tab.kanji}</span>
                <span 
                  className={`tab-label ${isActive ? 'blur-[0.5px] text-[#ff7a7a] tracking-[0.18em]' : ''}`}
                  style={isActive ? { textShadow: "0 0 8px rgba(255,42,42,0.9), 0 0 20px rgba(255,42,42,0.5), 0 0 40px rgba(255,42,42,0.2)" } : {}}
                >
                  {tab.title}
                </span>
              </div>
            );
          })}
        </div>

        {/* CORNER BRACKET ORNAMENTS */}
        <div className="corner-tl border-reveal absolute top-[20px] left-0 w-8 h-8 pointer-events-none" />
        <div className="corner-br border-reveal absolute bottom-[20px] right-0 w-8 h-8 pointer-events-none" />
      </motion.div>
      </motion.div>
    </>
  );
}
