import React from 'react';

interface CelestialSunMeshProps {
  size?: number;
  elevation?: number;
  isDragging?: boolean;
  className?: string;
}

export const CelestialSunMesh: React.FC<CelestialSunMeshProps> = React.memo(({
  size = 64,
  elevation = 45,
  isDragging = false,
  className = '',
}) => {
  // Dynamic color warmth based on solar elevation (0-90 degrees)
  const isHorizon = elevation < 22;
  const isHighNoon = elevation > 55;

  return (
    <div
      className={`relative flex items-center justify-center select-none pointer-events-none will-change-transform ${className}`}
      style={{ width: size, height: size }}
    >
      {/* 1. Deep Atmospheric Solar Corona Bloom Glow */}
      <div 
        className={`absolute -inset-8 rounded-full bg-gradient-to-r ${
          isHorizon 
            ? 'from-rose-600/40 via-orange-500/35 to-amber-500/40' 
            : 'from-amber-400/40 via-yellow-300/35 to-orange-400/40'
        } blur-2xl pointer-events-none transition-all duration-300 ${
          isDragging ? 'scale-135 opacity-100' : 'scale-100 opacity-80'
        }`}
      />
      
      {/* 2. Secondary Intense Thermal Pulse Ring */}
      <div 
        className={`absolute -inset-3.5 rounded-full ${
          isHorizon 
            ? 'bg-gradient-to-tr from-rose-500/60 to-amber-400/60' 
            : 'bg-gradient-to-tr from-amber-400/60 to-yellow-200/60'
        } blur-xl pointer-events-none transition-transform duration-300 ${
          isDragging ? 'scale-120' : 'scale-100 animate-pulse'
        }`}
        style={{ animationDuration: '4s' }}
      />

      {/* 3. Cinematic Anamorphic Horizontal Flare Streak */}
      <div 
        className={`absolute -left-16 -right-16 h-[2.5px] pointer-events-none transition-all duration-300 ${
          isDragging ? 'opacity-100 scale-y-150' : 'opacity-80'
        }`}
        style={{
          background: isHorizon
            ? 'linear-gradient(90deg, transparent 0%, rgba(251,146,60,0.1) 15%, rgba(255,255,255,0.95) 50%, rgba(251,146,60,0.1) 85%, transparent 100%)'
            : 'linear-gradient(90deg, transparent 0%, rgba(254,240,138,0.15) 15%, rgba(255,255,255,0.98) 50%, rgba(254,240,138,0.15) 85%, transparent 100%)',
          filter: 'drop-shadow(0 0 4px rgba(255,255,255,0.8))'
        }}
      />

      {/* 4. 4-Point Specular Diffraction Star Cross */}
      <div 
        className={`absolute inset-0 flex items-center justify-center pointer-events-none transition-transform duration-500 ${
          isDragging ? 'scale-125 rotate-45' : 'scale-100'
        }`}
      >
        <div className="w-[1.5px] h-[calc(100%+28px)] bg-gradient-to-b from-transparent via-white/80 to-transparent blur-[0.4px]" />
        <div className="h-[1.5px] w-[calc(100%+28px)] bg-gradient-to-r from-transparent via-white/80 to-transparent blur-[0.4px] absolute" />
      </div>

      {/* 5. Outer Rotating Coronal Streamers (16-Ray Crown) */}
      <svg
        viewBox="0 0 100 100"
        className={`absolute -inset-5 w-[calc(100%+40px)] h-[calc(100%+40px)] pointer-events-none transition-all duration-300 ${
          isDragging ? 'opacity-100 scale-110' : 'opacity-85 animate-spin'
        }`}
        style={{ animationDuration: '36s' }}
      >
        <defs>
          <radialGradient id="sunStreamerGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
            <stop offset="30%" stopColor={isHorizon ? '#fb923c' : '#fde047'} stopOpacity="0.8" />
            <stop offset="65%" stopColor={isHorizon ? '#ea580c' : '#f59e0b'} stopOpacity="0.35" />
            <stop offset="100%" stopColor="#ef4444" stopOpacity="0" />
          </radialGradient>
        </defs>
        {[...Array(16)].map((_, i) => {
          const angle = (i * 360) / 16;
          const isMajor = i % 2 === 0;
          const isSuperMajor = i % 4 === 0;
          const length = isSuperMajor ? 49 : isMajor ? 44 : 39;
          const width = isSuperMajor ? 6.5 : isMajor ? 5 : 3.5;
          return (
            <path
              key={`streamer-${i}`}
              d={`M 50 50 L ${50 - width / 2} ${50 - length} Q 50 ${50 - length - (isSuperMajor ? 7 : 4)} ${50 + width / 2} ${50 - length} Z`}
              fill="url(#sunStreamerGrad)"
              transform={`rotate(${angle} 50 50)`}
            />
          );
        })}
      </svg>

      {/* 6. Counter-Rotating Inner Coronal Lattice (8 Needles) */}
      <svg
        viewBox="0 0 100 100"
        className={`absolute -inset-2.5 w-[calc(100%+20px)] h-[calc(100%+20px)] pointer-events-none ${
          isDragging ? '' : 'animate-spin'
        }`}
        style={{ animationDuration: '22s', animationDirection: 'reverse' }}
      >
        <defs>
          <linearGradient id="coronaNeedleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="1" />
            <stop offset="40%" stopColor="#fef08a" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[...Array(8)].map((_, i) => {
          const angle = i * 45;
          return (
            <polygon
              key={`needle-${i}`}
              points="48,8 52,8 51,50 49,50"
              fill="url(#coronaNeedleGrad)"
              transform={`rotate(${angle} 50 50)`}
              className="opacity-95"
            />
          );
        })}
      </svg>

      {/* 7. 3D Volumetric Photosphere Solar Orb */}
      <div 
        className="relative rounded-full overflow-hidden flex items-center justify-center transition-all duration-300"
        style={{
          width: size * 0.72,
          height: size * 0.72,
          boxShadow: isHorizon
            ? '0 0 34px rgba(249, 115, 22, 0.95), inset 0 0 18px rgba(254, 215, 170, 0.9), inset 0 2px 4px rgba(255, 255, 255, 1)'
            : '0 0 38px rgba(251, 191, 36, 0.95), inset 0 0 18px rgba(254, 240, 138, 0.9), inset 0 2px 4px rgba(255, 255, 255, 1)',
          filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.25))'
        }}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <defs>
            {/* Multi-stop 3D Radial Core Gradient */}
            <radialGradient id="sunPhotosphere3D" cx="34%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="14%" stopColor={isHorizon ? '#ffedd5' : '#fffbeb'} />
              <stop offset="35%" stopColor={isHorizon ? '#fed7aa' : '#fef08a'} />
              <stop offset="62%" stopColor={isHorizon ? '#f97316' : '#f59e0b'} />
              <stop offset="85%" stopColor={isHorizon ? '#ea580c' : '#ea580c'} />
              <stop offset="100%" stopColor={isHorizon ? '#9a3412' : '#b43403'} />
            </radialGradient>

            {/* Plasma Convection Granulation */}
            <radialGradient id="plasmaGlowCore" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#fde047" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#ea580c" stopOpacity="0" />
            </radialGradient>

            {/* Solar Magnetic Prominence Loop Gradient */}
            <linearGradient id="prominenceGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.9" />
              <stop offset="50%" stopColor="#fef08a" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#f97316" stopOpacity="0.3" />
            </linearGradient>
          </defs>

          {/* Photosphere Base */}
          <circle cx="50" cy="50" r="49" fill="url(#sunPhotosphere3D)" />

          {/* Granulation & Solar Flare Highlights */}
          <circle cx="40" cy="36" r="33" fill="url(#plasmaGlowCore)" opacity="0.9" />
          
          {/* Solar Prominence Magnetic Arches */}
          <path
            d="M 24 40 Q 36 28 54 34 T 76 44"
            stroke="url(#prominenceGrad)"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
            opacity="0.85"
          />
          <path
            d="M 32 58 Q 48 48 68 56"
            stroke="url(#prominenceGrad)"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
            opacity="0.75"
          />
          <path
            d="M 44 24 Q 60 18 72 28"
            stroke="rgba(255, 255, 255, 0.7)"
            strokeWidth="1.8"
            strokeLinecap="round"
            fill="none"
            opacity="0.8"
          />

          {/* Granular Solar Flares (Micro Glints) */}
          <circle cx="34" cy="28" r="3.8" fill="#ffffff" opacity="0.98" />
          <circle cx="56" cy="24" r="2.4" fill="#fffbeb" opacity="0.9" />
          <circle cx="68" cy="46" r="3" fill="#fef08a" opacity="0.85" />
          <circle cx="28" cy="62" r="2.2" fill="#fed7aa" opacity="0.8" />
          <circle cx="48" cy="70" r="2.6" fill="#fde047" opacity="0.75" />

          {/* Sunspot Group (Active Magnetic Regions) */}
          <g opacity={isHorizon ? 0.35 : 0.55}>
            <circle cx="48" cy="46" r="1.8" fill="#7c2d12" />
            <circle cx="48" cy="46" r="1.1" fill="#431407" />
            <circle cx="52" cy="48" r="1.2" fill="#7c2d12" />
            <circle cx="52" cy="48" r="0.7" fill="#431407" />
          </g>

          {/* Solar Limb Darkening Rim */}
          <circle 
            cx="50" 
            cy="50" 
            r="48.5" 
            fill="none" 
            stroke="rgba(194, 65, 12, 0.55)" 
            strokeWidth="1.5" 
          />
        </svg>

        {/* 8. Ultra High-Specular Specular Light Core */}
        <div 
          className="absolute top-[14%] left-[18%] w-[30%] h-[30%] rounded-full bg-white blur-[1px] opacity-98 shadow-[0_0_14px_#ffffff]"
        />
      </div>
    </div>
  );
});

CelestialSunMesh.displayName = 'CelestialSunMesh';

interface CelestialMoonMeshProps {
  size?: number;
  shadowOffset?: number;
  phaseName?: string;
  isDragging?: boolean;
  className?: string;
}

export const CelestialMoonMesh: React.FC<CelestialMoonMeshProps> = React.memo(({
  size = 64,
  shadowOffset = 0,
  isDragging = false,
  className = '',
}) => {
  return (
    <div
      className={`relative flex items-center justify-center select-none pointer-events-none will-change-transform ${className}`}
      style={{ width: size, height: size }}
    >
      {/* 1. Deep Celestial Atmospheric Scattering Glow */}
      <div 
        className={`absolute -inset-7 rounded-full bg-gradient-to-tr from-indigo-500/30 via-cyan-400/30 to-blue-300/30 blur-2xl pointer-events-none transition-all duration-300 ${
          isDragging ? 'scale-135 opacity-100' : 'scale-100 opacity-85'
        }`}
      />
      <div 
        className="absolute -inset-3 rounded-full bg-sky-300/40 blur-xl pointer-events-none animate-pulse"
        style={{ animationDuration: '5s' }}
      />

      {/* 2. Micro Constellation & Stardust Spangles around Moon */}
      <div className="absolute -top-2 -right-2 w-2 h-2 rounded-full bg-cyan-100 shadow-[0_0_10px_#38bdf8] animate-ping" style={{ animationDuration: '3s' }} />
      <div className="absolute -top-1 -right-1 w-1.5 h-1.5 rounded-full bg-white shadow-[0_0_6px_#ffffff]" />
      <div className="absolute -bottom-2 -left-2 w-2 h-2 rounded-full bg-indigo-200 shadow-[0_0_8px_#818cf8]" />
      <div className="absolute top-1/2 -right-3.5 w-1 h-1 rounded-full bg-cyan-200 opacity-80" />
      <div className="absolute -bottom-1 right-2 w-1.2 h-1.2 rounded-full bg-white/90 shadow-[0_0_4px_#fff]" />

      {/* 3. 3D Spherical Lunar Body Container */}
      <div 
        className="relative rounded-full overflow-hidden flex items-center justify-center transition-all duration-300"
        style={{
          width: size * 0.72,
          height: size * 0.72,
          boxShadow: '0 0 32px rgba(186, 230, 253, 0.95), inset 0 0 16px rgba(224, 242, 254, 0.8), inset 0 2px 3px rgba(255, 255, 255, 1)',
          background: '#090e1a',
          filter: 'drop-shadow(0 4px 14px rgba(0,0,0,0.35))'
        }}
      >
        {/* Procedural High-Fidelity Lunar Topography */}
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <defs>
            {/* 3D Lunar Spherical Shading Gradient */}
            <radialGradient id="moonSphere3D" cx="30%" cy="26%" r="74%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="22%" stopColor="#f8fafc" />
              <stop offset="52%" stopColor="#cbd5e1" />
              <stop offset="78%" stopColor="#94a3b8" />
              <stop offset="94%" stopColor="#64748b" />
              <stop offset="100%" stopColor="#475569" />
            </radialGradient>

            {/* Basalt Lunar Maria Gradient (Seas) */}
            <radialGradient id="lunarMariaGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#334155" stopOpacity="0.92" />
              <stop offset="70%" stopColor="#475569" stopOpacity="0.75" />
              <stop offset="100%" stopColor="#64748b" stopOpacity="0" />
            </radialGradient>

            {/* Deep Impact Crater Cavity Gradient */}
            <radialGradient id="lunarCraterCavity" cx="38%" cy="38%" r="62%">
              <stop offset="0%" stopColor="#0f172a" stopOpacity="0.98" />
              <stop offset="65%" stopColor="#334155" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#94a3b8" stopOpacity="0" />
            </radialGradient>

            {/* Tycho Radial Ejecta Ray Gradient */}
            <linearGradient id="tychoRayGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#e2e8f0" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#94a3b8" stopOpacity="0" />
            </linearGradient>
          </defs>

          {/* Base Lunar Sphere */}
          <circle cx="50" cy="50" r="49" fill="url(#moonSphere3D)" />

          {/* 1. Realistic Major Lunar Seas (Maria) */}
          {/* Oceanus Procellarum & Mare Imbrium */}
          <path
            d="M 20 24 C 24 16, 42 18, 48 28 C 52 38, 44 48, 34 50 C 22 52, 16 42, 20 24 Z"
            fill="url(#lunarMariaGrad)"
          />
          {/* Mare Serenitatis & Mare Tranquillitatis */}
          <path
            d="M 50 22 C 64 20, 76 28, 74 42 C 72 52, 58 56, 50 46 C 44 38, 44 26, 50 22 Z"
            fill="url(#lunarMariaGrad)"
          />
          {/* Mare Crisium */}
          <ellipse cx="80" cy="34" rx="7" ry="5.5" fill="#334155" opacity="0.8" transform="rotate(-15 80 34)" />
          {/* Mare Nubium & Mare Humorum */}
          <path
            d="M 26 62 C 38 58, 48 64, 46 76 C 42 84, 26 82, 22 72 C 20 66, 22 62, 26 62 Z"
            fill="url(#lunarMariaGrad)"
          />
          {/* Mare Fecunditatis */}
          <ellipse cx="72" cy="58" rx="6" ry="4.5" fill="#334155" opacity="0.75" transform="rotate(20 72 58)" />

          {/* 2. Tycho Crater & Vast Radial Ray System (فوهة تايخو وشعاعها الفضي) */}
          <g id="tycho-ejecta-system">
            {/* Long Radial Ray Filaments */}
            <path d="M 48 82 L 28 54" stroke="url(#tychoRayGrad)" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M 48 82 L 18 72" stroke="url(#tychoRayGrad)" strokeWidth="0.9" strokeLinecap="round" />
            <path d="M 48 82 L 36 34" stroke="url(#tychoRayGrad)" strokeWidth="1.1" strokeLinecap="round" />
            <path d="M 48 82 L 52 42" stroke="url(#tychoRayGrad)" strokeWidth="1.3" strokeLinecap="round" />
            <path d="M 48 82 L 68 58" stroke="url(#tychoRayGrad)" strokeWidth="1.2" strokeLinecap="round" />
            <path d="M 48 82 L 78 72" stroke="url(#tychoRayGrad)" strokeWidth="0.9" strokeLinecap="round" />
            <path d="M 48 82 L 64 88" stroke="url(#tychoRayGrad)" strokeWidth="1" strokeLinecap="round" />
            <path d="M 48 82 L 32 86" stroke="url(#tychoRayGrad)" strokeWidth="0.9" strokeLinecap="round" />

            {/* Tycho Crater Rim & Bright Central Peak */}
            <circle cx="48" cy="82" r="5.2" fill="url(#lunarCraterCavity)" />
            <circle cx="48" cy="82" r="5.4" fill="none" stroke="#ffffff" strokeWidth="0.95" opacity="0.95" />
            <circle cx="47.5" cy="81.5" r="1.6" fill="#ffffff" opacity="1" />
          </g>

          {/* 3. Copernicus Crater (فوهة كوبرنيكوس) */}
          <g id="copernicus-crater-system">
            <circle cx="36" cy="44" r="4.8" fill="url(#lunarCraterCavity)" />
            <circle cx="36" cy="44" r="5" fill="none" stroke="#f8fafc" strokeWidth="0.85" opacity="0.92" />
            <circle cx="35.5" cy="43.5" r="1.3" fill="#ffffff" opacity="0.98" />
            {/* Copernicus Halo */}
            <circle cx="36" cy="44" r="7.5" fill="none" stroke="#ffffff" strokeWidth="0.5" strokeDasharray="1,1.5" opacity="0.6" />
          </g>

          {/* 4. Kepler Crater (فوهة كبلر) */}
          <g id="kepler-crater-system">
            <circle cx="24" cy="46" r="3.2" fill="url(#lunarCraterCavity)" />
            <circle cx="24" cy="46" r="3.4" fill="none" stroke="#f8fafc" strokeWidth="0.7" opacity="0.88" />
            <circle cx="23.7" cy="45.7" r="0.9" fill="#ffffff" opacity="0.95" />
          </g>

          {/* 5. Plato Crater (فوهة أفلاطون الداكنة) */}
          <ellipse cx="42" cy="18" rx="4.5" ry="2.8" fill="#0f172a" opacity="0.9" stroke="#ffffff" strokeWidth="0.6" />

          {/* 6. High-Detail Highlands Craters */}
          <circle cx="64" cy="62" r="2.8" fill="url(#lunarCraterCavity)" stroke="#ffffff" strokeWidth="0.55" opacity="0.85" />
          <circle cx="74" cy="54" r="2.2" fill="url(#lunarCraterCavity)" stroke="#ffffff" strokeWidth="0.5" opacity="0.8" />
          <circle cx="58" cy="74" r="3" fill="url(#lunarCraterCavity)" stroke="#ffffff" strokeWidth="0.55" opacity="0.85" />
          <circle cx="30" cy="76" r="2.2" fill="url(#lunarCraterCavity)" stroke="#ffffff" strokeWidth="0.45" opacity="0.8" />
          <circle cx="68" cy="24" r="2.4" fill="url(#lunarCraterCavity)" stroke="#ffffff" strokeWidth="0.5" opacity="0.8" />

          {/* Spherical Rim Specular Highlight Ring */}
          <circle 
            cx="50" 
            cy="50" 
            r="48.5" 
            fill="none" 
            stroke="rgba(255, 255, 255, 0.85)" 
            strokeWidth="1.4" 
          />
        </svg>

        {/* 4. Realistic 3D Phase Shadow Mask */}
        {shadowOffset !== 0 && (
          <div
            style={{
              transform: `translateX(${shadowOffset}px) scale(1.14)`,
            }}
            className="absolute inset-0 bg-[#040612]/94 rounded-full blur-[2px] pointer-events-none"
          />
        )}

        {/* 5. Specular Sunlight Glaze Sheen */}
        <div 
          className="absolute top-[6%] left-[8%] w-[42%] h-[42%] rounded-full bg-gradient-to-br from-white/70 via-white/20 to-transparent blur-[1px] pointer-events-none"
        />
      </div>
    </div>
  );
});

CelestialMoonMesh.displayName = 'CelestialMoonMesh';
