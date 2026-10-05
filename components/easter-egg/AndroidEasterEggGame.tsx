import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  X, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Trophy, 
  Sparkles, 
  Flame, 
  Award, 
  Play, 
  Pause,
  Rocket,
  Compass,
  Star,
  CheckCircle2,
  Share2
} from 'lucide-react';
import { triggerHaptic } from '../../utils/haptics';
import { toArabicNumerals } from '../../translations';

interface AndroidEasterEggGameProps {
  isOpen: boolean;
  onClose: () => void;
  isEnglish: boolean;
}

interface StarItem {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  label: string;
  labelEn: string;
  points: number;
  color: string;
  glow: string;
  pulsePhase: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  alpha: number;
  decay: number;
}

interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
}

const DHIKR_STAR_TYPES = [
  { label: 'سبحان الله', labelEn: 'SubhanAllah', points: 10, color: '#38bdf8', glow: 'rgba(56, 189, 248, 0.6)' },
  { label: 'الحمد لله', labelEn: 'Alhamdulillah', points: 20, color: '#4ade80', glow: 'rgba(74, 222, 128, 0.6)' },
  { label: 'لا إله إلا الله', labelEn: 'La ilaha illa Allah', points: 30, color: '#fbbf24', glow: 'rgba(251, 191, 36, 0.6)' },
  { label: 'الله أكبر', labelEn: 'Allahu Akbar', points: 50, color: '#f43f5e', glow: 'rgba(244, 63, 94, 0.6)' },
  { label: 'أستغفر الله', labelEn: 'Astaghfirullah', points: 100, color: '#c084fc', glow: 'rgba(192, 132, 252, 0.7)' },
];

export const AndroidEasterEggGame: React.FC<AndroidEasterEggGameProps> = ({
  isOpen,
  onClose,
  isEnglish
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [combo, setCombo] = useState(1);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [gameOver, setGameOver] = useState(false);
  const [timeLeft, setTimeLeft] = useState(45); // 45 seconds timed mode
  const [unlockedTitle, setUnlockedTitle] = useState<string | null>(null);

  // Game internal physics refs
  const playerRef = useRef({ x: 180, y: 300, radius: 22, vx: 0, vy: 0, targetX: 180, targetY: 300 });
  const starsRef = useRef<StarItem[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const floatingTextsRef = useRef<FloatingText[]>([]);
  const animFrameId = useRef<number | null>(null);
  const timerIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isDraggingRef = useRef(false);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Load high score
  useEffect(() => {
    try {
      const saved = localStorage.getItem('ajar_easter_egg_highscore');
      if (saved) setHighScore(parseInt(saved, 10) || 0);
    } catch {}
  }, []);

  // Web Audio Synthesizer for lag-free musical chimes
  const playChime = (type: 'star' | 'combo' | 'gameover') => {
    if (!soundEnabled) return;
    try {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioContextClass) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioContextClass();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') ctx.resume();

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      if (type === 'star') {
        const freqs = [523.25, 659.25, 783.99, 1046.5, 1318.5]; // Pentatonic spiritual chimes
        const freq = freqs[Math.floor(Math.random() * freqs.length)];
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, now + 0.18);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      } else if (type === 'combo') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.22);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
      } else {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.4);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      }

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    } catch {}
  };

  // Spawn initial and recurrent stars
  const spawnStar = (canvasWidth: number, canvasHeight: number) => {
    const type = DHIKR_STAR_TYPES[Math.floor(Math.random() * DHIKR_STAR_TYPES.length)];
    const star: StarItem = {
      id: Date.now() + Math.random(),
      x: Math.random() * (canvasWidth - 60) + 30,
      y: -30,
      vx: (Math.random() - 0.5) * 1.4,
      vy: Math.random() * 1.6 + 1.2,
      radius: Math.random() * 6 + 16,
      label: type.label,
      labelEn: type.labelEn,
      points: type.points,
      color: type.color,
      glow: type.glow,
      pulsePhase: Math.random() * Math.PI * 2
    };
    starsRef.current.push(star);
  };

  // Explode colorful Material You particles
  const createExplosion = (x: number, y: number, color: string) => {
    for (let i = 0; i < 22; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 4.5 + 1.5;
      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: Math.random() * 4 + 2,
        color,
        alpha: 1,
        decay: Math.random() * 0.03 + 0.02
      });
    }
  };

  // Start game
  const startGame = () => {
    setIsPlaying(true);
    setGameOver(false);
    setIsPaused(false);
    setScore(0);
    setCombo(1);
    setTimeLeft(45);
    setUnlockedTitle(null);
    starsRef.current = [];
    particlesRef.current = [];
    floatingTextsRef.current = [];
    triggerHaptic('impact');

    const canvas = canvasRef.current;
    if (canvas) {
      playerRef.current = {
        x: canvas.width / 2,
        y: canvas.height * 0.75,
        radius: 24,
        vx: 0,
        vy: 0,
        targetX: canvas.width / 2,
        targetY: canvas.height * 0.75
      };
      for (let i = 0; i < 5; i++) {
        spawnStar(canvas.width, canvas.height);
        starsRef.current[i].y = Math.random() * (canvas.height * 0.5);
      }
    }

    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    timerIntervalRef.current = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          endGame();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // End game
  const endGame = () => {
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setGameOver(true);
    setIsPlaying(false);
    playChime('gameover');
    triggerHaptic('success');

    setScore(currentScore => {
      if (currentScore > highScore) {
        setHighScore(currentScore);
        try {
          localStorage.setItem('ajar_easter_egg_highscore', currentScore.toString());
        } catch {}
      }

      if (currentScore >= 1200) {
        setUnlockedTitle(isEnglish ? '👑 Celestial Master of Barakah' : '👑 فلكي البركة الأعظم');
      } else if (currentScore >= 600) {
        setUnlockedTitle(isEnglish ? '🌟 Luminary Orbit Explorer' : '🌟 رائد مدار الأنوار');
      } else {
        setUnlockedTitle(isEnglish ? '✨ Seeker of Light' : '✨ سالك درب النور');
      }
      return currentScore;
    });
  };

  // Main Canvas Render Loop
  useEffect(() => {
    if (!isOpen) return;

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Resize canvas to parent
    const resizeCanvas = () => {
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width;
      canvas.height = rect.height;
    };
    resizeCanvas();
    window.addEventListener('resize', resizeCanvas);

    let lastSpawnTime = Date.now();

    const loop = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // 1. Draw Space & Nebula Grid
      ctx.fillStyle = '#060810';
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Starfield background
      ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
      for (let i = 0; i < 35; i++) {
        const bx = ((i * 47) % canvas.width);
        const by = ((i * 73 + Date.now() * 0.02) % canvas.height);
        const bsize = (i % 3 === 0) ? 1.8 : 1;
        ctx.fillRect(bx, by, bsize, bsize);
      }

      // Orbital ambient glow
      const grad = ctx.createRadialGradient(
        canvas.width / 2, canvas.height / 2, 10,
        canvas.width / 2, canvas.height / 2, canvas.width * 0.7
      );
      grad.addColorStop(0, 'rgba(56, 189, 248, 0.08)');
      grad.addColorStop(0.5, 'rgba(168, 85, 247, 0.05)');
      grad.addColorStop(1, 'transparent');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      if (isPlaying && !isPaused) {
        // Spawn stars periodically
        if (Date.now() - lastSpawnTime > 800) {
          spawnStar(canvas.width, canvas.height);
          lastSpawnTime = Date.now();
        }

        // Update player position with smooth spring physics
        const p = playerRef.current;
        p.x += (p.targetX - p.x) * 0.22;
        p.y += (p.targetY - p.y) * 0.22;

        // Player trail particles
        if (Math.random() < 0.4) {
          particlesRef.current.push({
            x: p.x + (Math.random() - 0.5) * 8,
            y: p.y + p.radius * 0.8,
            vx: (Math.random() - 0.5) * 0.8,
            vy: Math.random() * 2 + 1,
            radius: Math.random() * 3 + 1,
            color: '#38bdf8',
            alpha: 0.7,
            decay: 0.04
          });
        }

        // 2. Draw Player (Celestial Orb / Android Noor Beacon)
        ctx.save();
        ctx.shadowColor = 'rgba(56, 189, 248, 0.8)';
        ctx.shadowBlur = 18;
        const playerGrad = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.radius);
        playerGrad.addColorStop(0, '#ffffff');
        playerGrad.addColorStop(0.4, '#38bdf8');
        playerGrad.addColorStop(1, '#0284c7');
        ctx.fillStyle = playerGrad;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();

        // Pulsing orbital ring around player
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.75)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius + 6 + Math.sin(Date.now() * 0.008) * 3, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();

        // 3. Update & Draw Stars
        for (let i = starsRef.current.length - 1; i >= 0; i--) {
          const s = starsRef.current[i];
          s.x += s.vx;
          s.y += s.vy;
          s.pulsePhase += 0.05;

          // Check collision with player
          const dx = s.x - p.x;
          const dy = s.y - p.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < s.radius + p.radius) {
            // Collected!
            const earnedPoints = s.points * combo;
            setScore(prev => prev + earnedPoints);
            setCombo(prev => Math.min(10, prev + 1));
            createExplosion(s.x, s.y, s.color);
            playChime('star');
            triggerHaptic('selection');

            // Floating text
            floatingTextsRef.current.push({
              id: Date.now() + Math.random(),
              x: s.x,
              y: s.y,
              text: `+${earnedPoints} ${isEnglish ? s.labelEn : s.label}`,
              color: s.color,
              alpha: 1
            });

            starsRef.current.splice(i, 1);
            continue;
          }

          // Out of screen bounds
          if (s.y > canvas.height + 40 || s.x < -30 || s.x > canvas.width + 30) {
            starsRef.current.splice(i, 1);
            setCombo(1); // Reset combo on missed star
            continue;
          }

          // Draw Star Capsule
          ctx.save();
          ctx.shadowColor = s.glow;
          ctx.shadowBlur = 14;

          const currentRadius = s.radius + Math.sin(s.pulsePhase) * 2;
          const starGrad = ctx.createRadialGradient(s.x, s.y, 2, s.x, s.y, currentRadius);
          starGrad.addColorStop(0, '#ffffff');
          starGrad.addColorStop(0.5, s.color);
          starGrad.addColorStop(1, s.color + 'aa');

          ctx.fillStyle = starGrad;
          ctx.beginPath();
          ctx.arc(s.x, s.y, currentRadius, 0, Math.PI * 2);
          ctx.fill();

          // Label text above or on star
          ctx.font = 'bold 11px system-ui, -apple-system, sans-serif';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillStyle = '#ffffff';
          ctx.fillText(isEnglish ? s.labelEn : s.label, s.x, s.y + currentRadius + 12);
          ctx.restore();
        }

        // 4. Update & Draw Particles
        for (let i = particlesRef.current.length - 1; i >= 0; i--) {
          const pt = particlesRef.current[i];
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.alpha -= pt.decay;

          if (pt.alpha <= 0) {
            particlesRef.current.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.globalAlpha = pt.alpha;
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 5. Update & Draw Floating Scores
        for (let i = floatingTextsRef.current.length - 1; i >= 0; i--) {
          const ft = floatingTextsRef.current[i];
          ft.y -= 1.4;
          ft.alpha -= 0.025;

          if (ft.alpha <= 0) {
            floatingTextsRef.current.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.globalAlpha = ft.alpha;
          ctx.font = 'bold 13px system-ui, -apple-system, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = ft.color;
          ctx.shadowColor = ft.color;
          ctx.shadowBlur = 8;
          ctx.fillText(ft.text, ft.x, ft.y);
          ctx.restore();
        }
      }

      animFrameId.current = requestAnimationFrame(loop);
    };

    animFrameId.current = requestAnimationFrame(loop);

    return () => {
      if (animFrameId.current) cancelAnimationFrame(animFrameId.current);
      window.removeEventListener('resize', resizeCanvas);
    };
  }, [isOpen, isPlaying, isPaused, combo, isEnglish]);

  // Touch and pointer controllers for moving player
  const handlePointerDown = (e: React.PointerEvent) => {
    isDraggingRef.current = true;
    updateTargetPos(e);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDraggingRef.current || !isPlaying || isPaused) return;
    updateTargetPos(e);
  };

  const handlePointerUp = () => {
    isDraggingRef.current = false;
  };

  const updateTargetPos = (e: React.PointerEvent) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = Math.max(25, Math.min(canvas.width - 25, e.clientX - rect.left));
    const y = Math.max(30, Math.min(canvas.height - 30, e.clientY - rect.top));
    playerRef.current.targetX = x;
    playerRef.current.targetY = y;
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="fixed inset-0 z-[1000] bg-black/90 backdrop-blur-2xl flex items-center justify-center p-3 sm:p-5 select-none"
        dir={isEnglish ? 'ltr' : 'rtl'}
      >
        <div className="relative w-full max-w-md h-[90vh] max-h-[720px] bg-[#0c0f17] border border-cyan-500/30 rounded-[32px] overflow-hidden shadow-[0_25px_60px_-15px_rgba(6,182,212,0.35)] flex flex-col">
          
          {/* Top Control Bar */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-black/40 backdrop-blur-md z-30">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-xs">
                <Rocket className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                  {isEnglish ? 'Android 15 Easter Egg' : 'لعبة أندرويد • فلك البركة'}
                  <span className="px-1.5 py-0.5 rounded text-[9px] bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">
                    AJAR 2.5
                  </span>
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setSoundEnabled(!soundEnabled)}
                className="p-2 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition-all cursor-pointer"
                title={isEnglish ? 'Sound Toggle' : 'تبديل الصوت'}
              >
                {soundEnabled ? <Volume2 className="w-4 h-4 text-cyan-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
              </button>

              <button
                onClick={() => {
                  if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
                  onClose();
                }}
                className="p-2 rounded-full hover:bg-white/10 text-slate-300 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Game Stats Overlay Bar */}
          {isPlaying && (
            <div className="flex items-center justify-between px-4 py-2 bg-white/5 border-b border-white/5 z-20 text-xs font-bold">
              <div className="flex items-center gap-1.5 text-cyan-300">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{isEnglish ? 'Score:' : 'النقاط:'}</span>
                <span className="text-white font-black text-sm">{toArabicNumerals(score)}</span>
              </div>

              {combo > 1 && (
                <div className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[11px] font-black animate-pulse">
                  {combo}x {isEnglish ? 'Combo' : 'مضاعف البركة'}
                </div>
              )}

              <div className="flex items-center gap-1.5 text-emerald-400 font-mono text-sm">
                <span>⏱️ {timeLeft}s</span>
              </div>
            </div>
          )}

          {/* Interactive Game Canvas */}
          <div className="relative flex-1 w-full h-full touch-none overflow-hidden">
            <canvas
              ref={canvasRef}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              className="w-full h-full cursor-crosshair"
            />

            {/* Start Screen Overlay */}
            {!isPlaying && !gameOver && (
              <div className="absolute inset-0 bg-black/65 backdrop-blur-xs flex flex-col items-center justify-center p-6 text-center z-30">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-cyan-500 via-blue-600 to-purple-600 p-0.5 shadow-2xl shadow-cyan-500/30 mb-4"
                >
                  <div className="w-full h-full rounded-[22px] bg-[#0c101a] flex items-center justify-center">
                    <Sparkles className="w-10 h-10 text-cyan-300 animate-spin" style={{ animationDuration: '8s' }} />
                  </div>
                </motion.div>

                <h2 className="text-2xl font-black text-white mb-1.5 font-amiri">
                  {isEnglish ? 'Celestial Orbit of Barakah' : 'فلك البركة والأنوار'}
                </h2>
                <p className="text-xs text-slate-300 max-w-xs leading-relaxed mb-6 font-medium">
                  {isEnglish 
                    ? 'Drag your glowing orb to catch holy Dhikr stars, build high multipliers, and unlock Android celestial titles!' 
                    : 'اسحب النواة النورانية واجمع نجوم الأذكار المتساقطة لتحقيق أعلى مضاعف بركة وفتح ألقاب الفلك الإسلامي!'}
                </p>

                <div className="flex items-center gap-2 mb-6 text-xs text-amber-300 font-bold bg-amber-500/10 px-3.5 py-1.5 rounded-full border border-amber-500/20">
                  <Trophy className="w-4 h-4 text-amber-400" />
                  <span>{isEnglish ? `High Score: ${highScore}` : `أعلى رصيد: ${toArabicNumerals(highScore)}`}</span>
                </div>

                <button
                  onClick={startGame}
                  className="px-7 py-3 rounded-full bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 text-white font-bold text-sm shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 active:scale-95 transition-all flex items-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-white" />
                  <span>{isEnglish ? 'Start Playing' : 'انطلاق في الفلك'}</span>
                </button>
              </div>
            )}

            {/* Game Over Screen */}
            {gameOver && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center z-30"
              >
                <div className="w-16 h-16 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400 flex items-center justify-center mb-3">
                  <Award className="w-9 h-9" />
                </div>

                <h3 className="text-xl font-black text-white mb-1">
                  {isEnglish ? 'Time Is Up!' : 'انتهى وقت الجولة!'}
                </h3>

                {unlockedTitle && (
                  <p className="text-sm font-bold text-cyan-300 mb-3 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-500/30">
                    {unlockedTitle}
                  </p>
                )}

                <div className="bg-white/5 border border-white/10 rounded-2xl p-4 w-full max-w-xs space-y-2 mb-5">
                  <div className="flex justify-between text-xs text-slate-300">
                    <span>{isEnglish ? 'Final Score:' : 'النقاط المحققة:'}</span>
                    <span className="font-bold text-white text-base">{toArabicNumerals(score)}</span>
                  </div>
                  <div className="flex justify-between text-xs text-amber-300 border-t border-white/10 pt-2">
                    <span>{isEnglish ? 'All-Time Best:' : 'الرقم القياسي:'}</span>
                    <span className="font-bold text-amber-400">{toArabicNumerals(Math.max(score, highScore))}</span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    onClick={startGame}
                    className="px-6 py-2.5 rounded-full bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs transition-all active:scale-95 flex items-center gap-2 cursor-pointer shadow-md"
                  >
                    <RotateCcw className="w-4 h-4" />
                    <span>{isEnglish ? 'Play Again' : 'جولة جديدة'}</span>
                  </button>

                  <button
                    onClick={onClose}
                    className="px-5 py-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white font-bold text-xs transition-all active:scale-95 cursor-pointer"
                  >
                    <span>{isEnglish ? 'Close' : 'إغلاق'}</span>
                  </button>
                </div>
              </motion.div>
            )}
          </div>

          {/* Bottom Tips */}
          <div className="px-4 py-2.5 bg-black/60 border-t border-white/10 text-center text-[10.5px] text-slate-400">
            {isEnglish 
              ? '💡 Tap or drag anywhere inside the screen to steer the light orb.' 
              : '💡 اسحب إصبعك في أي مكان على الشاشة لتوجيه النواة النورانية.'}
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default AndroidEasterEggGame;
