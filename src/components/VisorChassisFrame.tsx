import React from 'react';

interface VisorChassisFrameProps {
  isKalyx: boolean;
}

/**
 * Dual-Layer Helmet-Visor Cockpit Chassis:
 * - Layer A (responsive stretched SVG): curved visor hood, smooth bezel rails,
 *   tilted translucent glass sheets, vertical hairline scales, and seamless curved bottom chin.
 * - Layer B (aspect-locked 1:1 medallions): circular pyramid lens, top-right wave medallion,
 *   and bottom corner rotary dials rendered in fixed square SVG containers so every circle
 *   remains mathematically 100% round at any viewport aspect ratio (zero oval distortion).
 */
export const VisorChassisFrame: React.FC<VisorChassisFrameProps> = ({ isKalyx }) => {
  const leftWarm = isKalyx ? '#fbbf24' : '#fb923c';
  const leftMid = isKalyx ? '#f97316' : '#ec4899';
  const rightGlow = isKalyx ? '#38bdf8' : '#34f5a8';
  const rightCyan = '#22d3ee';

  const leftTicks = Array.from({ length: 23 }, (_, i) => i);
  const rightTicks = Array.from({ length: 23 }, (_, i) => i);

  return (
    <>
      {/* ================================================================
          LAYER A: STRETCH-ADAPTIVE CURVED HELMET VISOR & BOTTOM CHIN
         ================================================================ */}
      <svg
        viewBox="0 0 1440 810"
        preserveAspectRatio="none"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          pointerEvents: 'none',
          zIndex: 2,
        }}
      >
        <defs>
          <linearGradient id="vcVigL" x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#02050d" stopOpacity="0.96" />
            <stop offset="48%" stopColor="#050b18" stopOpacity="0.62" />
            <stop offset="82%" stopColor="#060f20" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#060f20" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="vcVigR" x1="100%" y1="50%" x2="0%" y2="50%">
            <stop offset="0%" stopColor="#02050d" stopOpacity="0.96" />
            <stop offset="48%" stopColor="#050b18" stopOpacity="0.62" />
            <stop offset="82%" stopColor="#060f20" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#060f20" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="vcEdgeL" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.35" />
            <stop offset="28%" stopColor={leftWarm} stopOpacity="0.92" />
            <stop offset="62%" stopColor={leftMid} stopOpacity="0.65" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="vcEdgeR" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.45" />
            <stop offset="45%" stopColor={rightGlow} stopOpacity="0.92" />
            <stop offset="85%" stopColor={rightCyan} stopOpacity="0.65" />
            <stop offset="100%" stopColor={rightGlow} stopOpacity="0.45" />
          </linearGradient>

          <linearGradient id="vcTopLine" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#a855f7" stopOpacity="0.2" />
            <stop offset="16%" stopColor="#a855f7" stopOpacity="0.65" />
            <stop offset="42%" stopColor="#22d3ee" stopOpacity="0.72" />
            <stop offset="72%" stopColor="#34f5a8" stopOpacity="0.72" />
            <stop offset="88%" stopColor="#22d3ee" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.15" />
          </linearGradient>

          <linearGradient id="vcChinBg" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0b1a34" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#02060f" stopOpacity="0.96" />
          </linearGradient>

          <linearGradient id="vcDockRim" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.2" />
            <stop offset="18%" stopColor="#22d3ee" stopOpacity="0.78" />
            <stop offset="50%" stopColor="#67e8f9" stopOpacity="0.95" />
            <stop offset="82%" stopColor="#34f5a8" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#34f5a8" stopOpacity="0.2" />
          </linearGradient>

          <linearGradient id="vcGlassCardL" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1e1b38" stopOpacity="0.52" />
            <stop offset="100%" stopColor="#0a1224" stopOpacity="0.22" />
          </linearGradient>
          <linearGradient id="vcGlassCardR" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#0e2a38" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#081424" stopOpacity="0.22" />
          </linearGradient>

          <filter id="vcSoftBloom" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Outer helmet lens shading */}
        <path d="M 0 0 L 185 0 Q 34 405 188 810 L 0 810 Z" fill="url(#vcVigL)" />
        <path d="M 1440 0 L 1255 0 Q 1406 405 1252 810 L 1440 810 Z" fill="url(#vcVigR)" />

        {/* Glossy curved helmet frame ribs */}
        <path d="M 112 0 Q -8 405 118 810" fill="none" stroke="rgba(120, 175, 225, 0.16)" strokeWidth="22" />
        <path d="M 1328 0 Q 1448 405 1322 810" fill="none" stroke="rgba(90, 215, 195, 0.15)" strokeWidth="22" />
        <path d="M 122 0 Q 6 405 128 810" fill="none" stroke="rgba(148, 210, 255, 0.24)" strokeWidth="1.2" />
        <path d="M 1318 0 Q 1434 405 1312 810" fill="none" stroke="rgba(110, 231, 183, 0.24)" strokeWidth="1.2" />

        {/* Inner curved iridescent visor channel rails */}
        <path d="M 152 0 Q 34 405 156 810" fill="none" stroke="url(#vcEdgeL)" strokeWidth="1.6" opacity="0.82" />
        <path d="M 1288 0 Q 1406 405 1284 810" fill="none" stroke="url(#vcEdgeR)" strokeWidth="1.6" opacity="0.82" />

        {/* Curved accent glow segments along upper visor curves */}
        <path
          d="M 96 176 Q 60 278 52 364"
          fill="none"
          stroke={leftWarm}
          strokeWidth="3.2"
          strokeLinecap="round"
          filter="url(#vcSoftBloom)"
          opacity="0.78"
        />
        <path
          d="M 1344 176 Q 1380 278 1388 364"
          fill="none"
          stroke={rightGlow}
          strokeWidth="3.2"
          strokeLinecap="round"
          filter="url(#vcSoftBloom)"
          opacity="0.78"
        />

        {/* Top sculpted visor brow */}
        <path
          d="M 0 0 L 1440 0 L 1440 42 L 1300 42 L 1266 50 L 972 50 L 948 56 L 492 56 L 468 50 L 174 50 L 140 42 L 0 42 Z"
          fill="rgba(5, 11, 24, 0.72)"
        />
        <path
          d="M 140 42 L 174 50 L 468 50 L 492 56 L 948 56 L 972 50 L 1266 50 L 1300 42"
          fill="none"
          stroke="url(#vcTopLine)"
          strokeWidth="1.2"
        />
        <path d="M 98 148 L 128 74 L 180 94" fill="none" stroke="rgba(168, 85, 247, 0.36)" strokeWidth="1.2" />
        <path d="M 1342 148 L 1312 74 L 1260 94" fill="none" stroke="rgba(52, 245, 168, 0.36)" strokeWidth="1.2" />

        {/* Left recessed holographic sheets & hairline vertical scale */}
        <g opacity="0.82">
          <path
            d="M 98 176 L 154 196 L 132 276 L 78 260 Z"
            fill="url(#vcGlassCardL)"
            stroke="rgba(251, 146, 60, 0.28)"
            strokeWidth="0.9"
          />
          <line x1="101" y1="186" x2="144" y2="201" stroke={leftWarm} strokeWidth="2.2" opacity="0.82" />
          <g stroke="rgba(226, 232, 240, 0.32)" strokeWidth="1" strokeLinecap="round">
            <line x1="96" y1="201" x2="138" y2="215" />
            <line x1="93" y1="212" x2="128" y2="223" />
            <line x1="90" y1="223" x2="133" y2="237" />
            <line x1="87" y1="234" x2="120" y2="244" />
            <line x1="84" y1="245" x2="125" y2="258" />
          </g>

          <g>
            <line x1="142" y1="286" x2="142" y2="524" stroke="rgba(148, 210, 255, 0.22)" strokeWidth="0.8" />
            {leftTicks.map((t) => {
              const y = 294 + t * 10;
              const major = t % 5 === 0;
              return (
                <line
                  key={`lt-${t}`}
                  x1={major ? 136 : 139}
                  y1={y}
                  x2={145}
                  y2={y}
                  stroke={major ? leftWarm : 'rgba(148, 210, 255, 0.34)'}
                  strokeWidth={major ? 1.1 : 0.75}
                />
              );
            })}
            <polygon points="48,405 63,398 63,412" fill={leftWarm} filter="url(#vcSoftBloom)" />
            <polyline points="63,405 130,405" fill="none" stroke={leftWarm} strokeWidth="0.9" opacity="0.55" />
            <polyline points="54,376 110,398" fill="none" stroke="rgba(251, 146, 60, 0.32)" strokeWidth="0.8" />
            <polyline points="54,434 110,412" fill="none" stroke="rgba(236, 72, 153, 0.32)" strokeWidth="0.8" />
          </g>

          <path
            d="M 80 564 L 138 552 L 158 656 L 104 670 Z"
            fill="url(#vcGlassCardL)"
            stroke="rgba(168, 85, 247, 0.24)"
            strokeWidth="0.9"
          />
          <g strokeLinecap="round" opacity="0.52">
            {[0, 1, 2, 3, 4, 5, 6].map((row) => {
              const y = 574 + row * 12;
              const x0 = 90 + row * 2.8;
              return (
                <g key={`ld-${row}`}>
                  <line x1={x0} y1={y} x2={x0 + 18 + (row % 3) * 8} y2={y - 3} stroke={row % 2 === 0 ? '#fdba74' : '#c084fc'} strokeWidth="1.2" />
                  <line x1={x0 + 38} y1={y - 6} x2={x0 + 48} y2={y - 8} stroke="rgba(148, 210, 255, 0.45)" strokeWidth="1" />
                </g>
              );
            })}
          </g>
        </g>

        {/* Right recessed holographic sheets & hairline vertical scale */}
        <g opacity="0.82">
          <path
            d="M 1342 184 L 1286 204 L 1308 312 L 1362 296 Z"
            fill="url(#vcGlassCardR)"
            stroke="rgba(52, 245, 168, 0.28)"
            strokeWidth="0.9"
          />
          <line x1="1338" y1="196" x2="1296" y2="211" stroke={rightGlow} strokeWidth="2.2" opacity="0.8" />
          <g stroke="rgba(167, 243, 208, 0.34)" strokeWidth="1" strokeLinecap="round">
            <line x1="1340" y1="212" x2="1300" y2="225" />
            <line x1="1343" y1="224" x2="1308" y2="235" />
            <line x1="1346" y1="236" x2="1304" y2="249" />
            <line x1="1349" y1="248" x2="1312" y2="260" />
            <line x1="1352" y1="260" x2="1308" y2="274" />
            <line x1="1354" y1="272" x2="1318" y2="284" />
          </g>

          <g>
            <line x1="1298" y1="286" x2="1298" y2="524" stroke="rgba(110, 231, 183, 0.22)" strokeWidth="0.8" />
            {rightTicks.map((t) => {
              const y = 294 + t * 10;
              const major = t % 5 === 0;
              return (
                <line
                  key={`rt-${t}`}
                  x1={1295}
                  y1={y}
                  x2={major ? 1304 : 1301}
                  y2={y}
                  stroke={major ? rightGlow : 'rgba(110, 231, 183, 0.34)'}
                  strokeWidth={major ? 1.1 : 0.75}
                />
              );
            })}
            <polygon points="1392,405 1377,398 1377,412" fill={rightGlow} filter="url(#vcSoftBloom)" />
            <polyline points="1377,405 1310,405" fill="none" stroke={rightGlow} strokeWidth="0.9" opacity="0.55" />
            <polyline points="1386,376 1330,398" fill="none" stroke="rgba(52, 245, 168, 0.32)" strokeWidth="0.8" />
            <polyline points="1386,434 1330,412" fill="none" stroke="rgba(34, 211, 238, 0.32)" strokeWidth="0.8" />
          </g>

          <path
            d="M 1360 554 L 1302 542 L 1282 650 L 1336 664 Z"
            fill="url(#vcGlassCardR)"
            stroke="rgba(34, 211, 238, 0.24)"
            strokeWidth="0.9"
          />
          <g strokeLinecap="round" opacity="0.52">
            {[0, 1, 2, 3, 4, 5, 6].map((row) => {
              const y = 566 + row * 12;
              const xEnd = 1348 - row * 2.6;
              return (
                <g key={`rd-${row}`}>
                  <line x1={xEnd} y1={y} x2={xEnd - 22 - (row % 3) * 8} y2={y - 3} stroke={row % 2 === 0 ? '#34f5a8' : '#38bdf8'} strokeWidth="1.2" />
                  <line x1={xEnd - 44} y1={y - 6} x2={xEnd - 54} y2={y - 8} stroke="rgba(167, 243, 208, 0.4)" strokeWidth="1" />
                </g>
              );
            })}
          </g>
        </g>

        {/* Seamless sculpted bottom cockpit chin & curved trapezoid dock bridge */}
        <path
          d="M 118 810
             C 142 786, 174 776, 216 776
             L 476 776
             C 496 776, 506 742, 532 742
             L 908 742
             C 934 742, 944 776, 964 776
             L 1224 776
             C 1266 776, 1298 786, 1322 810 Z"
          fill="url(#vcChinBg)"
        />
        <path
          d="M 142 794
             C 164 780, 188 776, 216 776
             L 476 776
             C 496 776, 506 742, 532 742
             L 908 742
             C 934 742, 944 776, 964 776
             L 1224 776
             C 1252 776, 1276 780, 1298 794"
          fill="none"
          stroke="url(#vcDockRim)"
          strokeWidth="1.6"
          filter="url(#vcSoftBloom)"
        />

        <line x1="234" y1="794" x2="418" y2="794" stroke="rgba(56, 189, 248, 0.55)" strokeWidth="2.2" strokeLinecap="round" />
        <g stroke="rgba(125, 211, 252, 0.44)" strokeWidth="1.2">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <line key={`bv-l-${i}`} x1={434 + i * 7} y1="799" x2={439 + i * 7} y2="789" />
          ))}
        </g>

        <g stroke="rgba(110, 231, 183, 0.44)" strokeWidth="1.2">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <line key={`bv-r-${i}`} x1={958 + i * 7} y1="789" x2={963 + i * 7} y2="799" />
          ))}
        </g>
        <line x1="1022" y1="794" x2="1206" y2="794" stroke="rgba(52, 245, 168, 0.55)" strokeWidth="2.2" strokeLinecap="round" />
      </svg>

      {/* ================================================================
          LAYER B: ASPECT-LOCKED 1:1 CIRCULAR MEDALLIONS (NEVER OVAL!)
         ================================================================ */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          zIndex: 3,
        }}
      >
        {/* 1. Left-Mid 3D Golden Glass Pyramid Medallion (Perfect Circle) */}
        <div
          style={{
            position: 'absolute',
            left: 'calc(5.2% - 22px)',
            top: '38%',
            width: 50,
            height: 50,
          }}
        >
          <svg width="50" height="50" viewBox="0 0 56 56">
            <defs>
              <radialGradient id="medPyrGlow" cx="50%" cy="55%" r="55%">
                <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.32" />
                <stop offset="65%" stopColor="#fb923c" stopOpacity="0.08" />
                <stop offset="100%" stopColor="#060e1e" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="28" cy="28" r="27" fill="url(#medPyrGlow)" />
            <circle cx="28" cy="28" r="23" fill="rgba(7, 15, 30, 0.78)" stroke="rgba(251, 146, 60, 0.45)" strokeWidth="1.1" />
            <circle cx="28" cy="28" r="18" fill="none" stroke="rgba(251, 191, 36, 0.25)" strokeWidth="0.9" strokeDasharray="3 3" />
            <polygon points="28,15 16,37 30,40" fill="rgba(251, 191, 36, 0.28)" stroke="#fcd34d" strokeWidth="1" strokeLinejoin="round" />
            <polygon points="28,15 30,40 40,36" fill="rgba(251, 113, 133, 0.24)" stroke="#fb923c" strokeWidth="1" strokeLinejoin="round" />
            <line x1="28" y1="15" x2="30" y2="40" stroke="#fef08a" strokeWidth="1.1" opacity="0.88" />
          </svg>
        </div>

        {/* 2. Top-Right Minimal Lime-Emerald Wave-Ring Medallion (Perfect Circle) */}
        <div
          style={{
            position: 'absolute',
            right: 'calc(5.8% - 18px)',
            top: '14%',
            width: 44,
            height: 44,
          }}
        >
          <svg width="44" height="44" viewBox="0 0 48 48">
            <circle cx="24" cy="24" r="21" fill="rgba(7, 18, 32, 0.8)" stroke="rgba(52, 245, 168, 0.52)" strokeWidth="1.2" />
            <circle
              cx="24"
              cy="24"
              r="16.5"
              fill="none"
              stroke="#a3e635"
              strokeWidth="2.2"
              strokeDasharray="58 34"
              strokeLinecap="round"
            />
            <path d="M 17 25 L 20.5 19.5 L 24 28 L 27.5 20.5 L 31 25" fill="none" stroke="#bef264" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>

        {/* 3. Bottom-Left Concentric Amber Rotary Dial (Perfect Circle) */}
        <div
          style={{
            position: 'absolute',
            left: 'calc(8.6% - 22px)',
            bottom: '5.5%',
            width: 52,
            height: 52,
          }}
        >
          <svg width="52" height="52" viewBox="0 0 60 60">
            <defs>
              <radialGradient id="medDialL" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#fb923c" stopOpacity="0.22" />
                <stop offset="72%" stopColor="#0a1528" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#040914" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="30" cy="30" r="29" fill="url(#medDialL)" />
            <circle cx="30" cy="30" r="23" fill="rgba(7, 14, 28, 0.84)" stroke="rgba(251, 146, 60, 0.44)" strokeWidth="1.1" />
            <circle
              cx="30"
              cy="30"
              r="18"
              fill="none"
              stroke={leftWarm}
              strokeWidth="2.4"
              strokeDasharray="48 22 14 28"
              strokeLinecap="round"
              className="vnl-spin-slow"
            />
            <circle cx="30" cy="30" r="10.5" fill="none" stroke="rgba(250, 204, 21, 0.42)" strokeWidth="1" strokeDasharray="3 4" />
            <circle cx="30" cy="30" r="3" fill={leftWarm} opacity="0.88" />
          </svg>
        </div>

        {/* 4. Bottom-Right Concentric Emerald Rotary Dial (Perfect Circle) */}
        <div
          style={{
            position: 'absolute',
            right: 'calc(8.6% - 22px)',
            bottom: '5.5%',
            width: 52,
            height: 52,
          }}
        >
          <svg width="52" height="52" viewBox="0 0 60 60">
            <defs>
              <radialGradient id="medDialR" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#34f5a8" stopOpacity="0.22" />
                <stop offset="72%" stopColor="#0a1828" stopOpacity="0.55" />
                <stop offset="100%" stopColor="#040914" stopOpacity="0" />
              </radialGradient>
            </defs>
            <circle cx="30" cy="30" r="29" fill="url(#medDialR)" />
            <circle cx="30" cy="30" r="23" fill="rgba(7, 16, 30, 0.84)" stroke="rgba(52, 245, 168, 0.44)" strokeWidth="1.1" />
            <circle
              cx="30"
              cy="30"
              r="18"
              fill="none"
              stroke={rightGlow}
              strokeWidth="2.4"
              strokeDasharray="58 22 10 24"
              strokeLinecap="round"
              className="vnl-spin-rev"
            />
            <circle cx="30" cy="30" r="10.5" fill="none" stroke="rgba(34, 211, 238, 0.42)" strokeWidth="1" strokeDasharray="3 4" />
            <circle cx="30" cy="30" r="3" fill={rightGlow} opacity="0.88" />
          </svg>
        </div>
      </div>
    </>
  );
};
