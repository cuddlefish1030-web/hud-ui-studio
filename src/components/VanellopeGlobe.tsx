import React from 'react';
import { GLOBE_MODE_META, GlobeMode, GlobeOverlay } from '../data/vanellopeData';

export type VanellopeAction = 'idle' | 'wave' | 'suit' | 'coffee' | 'hologram' | 'jump' | 'voice';
export type RobotPersona = 'vanellope' | 'kalyx';

interface VanellopeGlobeProps {
  persona: RobotPersona;
  globeMode: GlobeMode;
  globeOverlay: GlobeOverlay;
  action: VanellopeAction;
  micState: 'on' | 'standby' | 'muted';
  isTalking: boolean;
  posScanned: boolean;
}

const WAVE_HEIGHTS = [
  8, 14, 10, 22, 16, 10, 20, 28, 16, 12, 26, 34, 20, 14, 28, 36, 22, 14, 24, 32,
  18, 12, 26, 20, 14, 24, 16, 10, 18, 12, 8,
];

function buildArcTicks(
  cx: number,
  cy: number,
  rInner: number,
  rOuter: number,
  startDeg: number,
  endDeg: number,
  count: number,
) {
  const lines: Array<{ x1: number; y1: number; x2: number; y2: number; major: boolean }> = [];
  for (let i = 0; i <= count; i++) {
    const deg = startDeg + ((endDeg - startDeg) * i) / count;
    const rad = (deg * Math.PI) / 180;
    const major = i % 5 === 0;
    const r2 = major ? rOuter + 4 : rOuter;
    lines.push({
      x1: cx + Math.cos(rad) * rInner,
      y1: cy + Math.sin(rad) * rInner,
      x2: cx + Math.cos(rad) * r2,
      y2: cy + Math.sin(rad) * r2,
      major,
    });
  }
  return lines;
}

const LEFT_ARC_TICKS = buildArcTicks(320, 228, 184, 190, 134, 226, 40);
const RIGHT_ARC_TICKS = buildArcTicks(320, 228, 184, 190, -46, 46, 40);

export const VanellopeGlobe: React.FC<VanellopeGlobeProps> = ({
  persona,
  globeMode,
  globeOverlay,
  action,
  micState,
  isTalking,
  posScanned,
}) => {
  const isKalyx = persona === 'kalyx';
  const suitBoost = action === 'suit';
  const holoMode = action === 'hologram' || globeOverlay !== 'none';
  const modeMeta = GLOBE_MODE_META[globeMode];

  const statusHeadline =
    micState === 'muted'
      ? 'Mic muted'
      : isTalking || action === 'voice'
        ? isKalyx
          ? 'Kalyx listening...'
          : 'Listening live...'
        : micState === 'standby'
          ? 'Standby mode'
          : 'Ready to talk';

  const visorStatus =
    globeOverlay === 'formcoach'
      ? 'FORM COACH AR'
      : globeOverlay === 'holocad'
        ? 'HOLOCAD · 3D AXIS'
        : micState === 'muted'
          ? 'VISION STANDBY'
          : isTalking || action === 'voice'
            ? 'EYE TRACK · LIVE'
            : 'CAM · FACE LOCK';

  const voiceStatus =
    micState === 'muted'
      ? 'AUDIO MUTED'
      : isTalking || action === 'voice'
        ? isKalyx
          ? 'KALYX · SPEAKING'
          : 'DESPINA · SPEAKING'
        : isKalyx
          ? 'KALYX · TACTICAL'
          : 'DESPINA · 14ms';

  const gestureStatus =
    action === 'wave'
      ? 'ACT · WAVING'
      : action === 'coffee'
        ? 'PROP · ESPRESSO'
        : action === 'suit'
          ? 'ARMOR · OVERDRIVE'
          : globeOverlay === 'holodesk' || action === 'hologram'
            ? 'HOLO DESK · AR'
            : action === 'jump'
              ? 'THRUST · JUMP'
              : 'HOLO LINK · 96%';

  const driveStatus =
    action === 'jump'
      ? 'THRUST · MAX'
      : action === 'suit'
        ? 'CORE · 100% BOOST'
        : posScanned
          ? 'POS · ₱214.5K LIVE'
          : globeMode !== 'Robot'
            ? modeMeta.badge
            : isKalyx
              ? 'STEALTH · ARMED'
              : 'GYRO · STABLE';

  const coreColor = suitBoost ? '#fb923c' : isKalyx ? '#facc15' : '#34f5a8';

  const avatarAnimClass =
    action === 'jump'
      ? 'vnl-avatar-jump'
      : action === 'wave'
        ? 'vnl-robot-wave'
        : holoMode
          ? 'vnl-avatar-float vnl-avatar-holo'
          : 'vnl-avatar-float';

  return (
    <div
      style={{
        position: 'relative',
        width: 'min(620px, 100%)',
        height: 'min(520px, 64vh)',
        minHeight: 350,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <svg
        viewBox="0 0 640 460"
        style={{ width: '100%', height: '100%', overflow: 'visible' }}
        role="img"
        aria-label={`${isKalyx ? 'Kalyx' : 'Vanellope'} holographic globe and live robot telemetry`}
      >
        <defs>
          <linearGradient id="vgSphereRim" x1="15%" y1="0%" x2="88%" y2="95%">
            <stop offset="0%" stopColor={isKalyx ? '#fde047' : '#5efce8'} />
            <stop offset="28%" stopColor={isKalyx ? '#fb923c' : '#22d3ee'} />
            <stop offset="58%" stopColor={isKalyx ? '#f43f5e' : '#e879f9'} />
            <stop offset="82%" stopColor="#a855f7" />
            <stop offset="100%" stopColor="#38bdf8" />
          </linearGradient>

          <radialGradient id="vgSphereBody" cx="46%" cy="30%" r="64%">
            <stop offset="0%" stopColor={isKalyx ? '#fbbf24' : '#4fffe0'} stopOpacity="0.22" />
            <stop offset="35%" stopColor="#143258" stopOpacity="0.26" />
            <stop offset="70%" stopColor="#581c87" stopOpacity="0.22" />
            <stop offset="92%" stopColor={isKalyx ? '#fb923c' : '#38bdf8'} stopOpacity="0.34" />
            <stop offset="100%" stopColor="#e879f9" stopOpacity="0.46" />
          </radialGradient>

          <radialGradient id="vgOuterAura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={suitBoost || isKalyx ? '#fb923c' : modeMeta.accent} stopOpacity="0.32" />
            <stop offset="52%" stopColor="#7c3aed" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#050a16" stopOpacity="0" />
          </radialGradient>

          <linearGradient id="vgArcL" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ec4899" stopOpacity="0.65" />
            <stop offset="48%" stopColor="#fb923c" stopOpacity="0.98" />
            <stop offset="82%" stopColor="#f472b6" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#38bdf8" stopOpacity="0.65" />
          </linearGradient>

          <linearGradient id="vgArcR" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#34f5a8" stopOpacity="0.65" />
            <stop offset="48%" stopColor="#22d3ee" stopOpacity="0.95" />
            <stop offset="82%" stopColor="#a855f7" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#ec4899" stopOpacity="0.65" />
          </linearGradient>

          <linearGradient id="vgEquator" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="35%" stopColor="#fde047" stopOpacity="0.72" />
            <stop offset="72%" stopColor="#67e8f9" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#f472b6" />
          </linearGradient>

          <clipPath id="vgGlobeClip">
            <circle cx="320" cy="228" r="158" />
          </clipPath>

          <filter id="vgGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="vgGlowSoft" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Ambient cosmic halo */}
        <circle cx="320" cy="228" r="224" fill="url(#vgOuterAura)" />

        {/* Outer precision avionics compass arcs */}
        <path
          d="M 188 94 A 196 196 0 0 0 188 362"
          fill="none"
          stroke="url(#vgArcL)"
          strokeWidth="1.9"
          strokeLinecap="round"
          filter="url(#vgGlow)"
        />
        <path
          d="M 452 94 A 196 196 0 0 1 452 362"
          fill="none"
          stroke="url(#vgArcR)"
          strokeWidth="1.9"
          strokeLinecap="round"
          filter="url(#vgGlow)"
        />

        {/* Millimeter radial tick marks */}
        <g opacity="0.72">
          {LEFT_ARC_TICKS.map((t, idx) => (
            <line
              key={`ltick-${idx}`}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={idx < 14 ? '#ec4899' : idx < 28 ? '#fb923c' : '#38bdf8'}
              strokeWidth={t.major ? 1.2 : 0.7}
            />
          ))}
          {RIGHT_ARC_TICKS.map((t, idx) => (
            <line
              key={`rtick-${idx}`}
              x1={t.x1}
              y1={t.y1}
              x2={t.x2}
              y2={t.y2}
              stroke={idx < 14 ? '#34f5a8' : idx < 28 ? '#22d3ee' : '#c084fc'}
              strokeWidth={t.major ? 1.2 : 0.7}
            />
          ))}
        </g>

        {/* Secondary precision dashed arcs */}
        <path
          d="M 192 124 A 174 174 0 0 0 192 332"
          fill="none"
          stroke="rgba(251, 146, 60, 0.36)"
          strokeWidth="0.9"
          strokeDasharray="18 6 4 6"
        />
        <path
          d="M 448 124 A 174 174 0 0 1 448 332"
          fill="none"
          stroke="rgba(34, 211, 238, 0.36)"
          strokeWidth="0.9"
          strokeDasharray="18 6 4 6"
        />

        {/* 9 o'clock & 3 o'clock horizon pointers */}
        <g stroke="#fb923c" strokeWidth="1.5" strokeLinecap="round" opacity="0.92">
          <line x1="106" y1="228" x2="140" y2="228" />
          <polygon points="122,228 115,224 115,232" fill="#fb923c" />
          <line x1="146" y1="228" x2="162" y2="228" strokeWidth="1" opacity="0.65" />
        </g>
        <g stroke="#22d3ee" strokeWidth="1.5" strokeLinecap="round" opacity="0.92">
          <line x1="500" y1="228" x2="534" y2="228" />
          <polygon points="518,228 525,224 525,232" fill="#22d3ee" />
          <line x1="478" y1="228" x2="494" y2="228" strokeWidth="1" opacity="0.65" />
        </g>

        {/* North pole cross-reticle */}
        <g stroke="#5efce8" strokeWidth="1" opacity="0.68">
          <line x1="320" y1="52" x2="320" y2="66" />
          <line x1="314" y1="59" x2="326" y2="59" />
        </g>

        <g className="vnl-spin-slow" opacity="0.34">
          <circle cx="320" cy="228" r="172" fill="none" stroke="#67e8f9" strokeWidth="0.9" strokeDasharray="2 10" />
        </g>

        {/* Holographic Wireframe Sphere */}
        <g>
          <circle
            cx="320"
            cy="228"
            r="160"
            fill="url(#vgSphereBody)"
            stroke="url(#vgSphereRim)"
            strokeWidth="2.4"
            filter="url(#vgGlow)"
          />
          <circle cx="320" cy="228" r="158.5" fill="none" stroke="rgba(224, 249, 255, 0.35)" strokeWidth="0.8" />

          {/* Latitude Wireframes */}
          <g fill="none" stroke="#7dd3fc" strokeWidth="0.75" opacity="0.28">
            <ellipse cx="320" cy="116" rx="114" ry="18" />
            <ellipse cx="320" cy="154" rx="142" ry="24" />
            <ellipse cx="320" cy="192" rx="156" ry="27" />
            <ellipse cx="320" cy="264" rx="156" ry="27" />
            <ellipse cx="320" cy="302" rx="142" ry="24" />
            <ellipse cx="320" cy="340" rx="114" ry="18" />
          </g>

          {/* Longitude Meridians */}
          <g fill="none" stroke="#7dd3fc" strokeWidth="0.75" opacity="0.26">
            <ellipse cx="320" cy="228" rx="34" ry="160" />
            <ellipse cx="320" cy="228" rx="78" ry="160" />
            <ellipse cx="320" cy="228" rx="118" ry="160" />
            <ellipse cx="320" cy="228" rx="146" ry="160" />
            <line x1="320" y1="68" x2="320" y2="388" />
          </g>

          {/* Mode-Specific Live Overlays Inside Sphere */}
          <g clipPath="url(#vgGlobeClip)">
            {/* Palawan Geo-Orbit Highlight */}
            {globeMode === 'Palawan' && (
              <g>
                <circle cx="382" cy="196" r="12" fill="none" stroke="#34f5a8" strokeWidth="1.2" opacity="0.85" />
                <circle cx="382" cy="196" r="3.5" fill="#34f5a8" filter="url(#vgGlow)" />
                <text x="398" y="199" fill="#a7f3d0" fontSize="8.5" fontFamily="monospace">PALAWAN</text>
              </g>
            )}

            {/* Linked Multi-Node Constellation Mesh */}
            {globeMode === 'Linked' && (
              <g stroke="#c084fc" strokeWidth="1" opacity="0.65">
                <line x1="234" y1="168" x2="404" y2="178" strokeDasharray="4 4" />
                <line x1="404" y1="178" x2="416" y2="274" strokeDasharray="4 4" />
                <line x1="234" y1="168" x2="222" y2="276" strokeDasharray="4 4" />
                <line x1="222" y1="276" x2="416" y2="274" strokeDasharray="4 4" />
              </g>
            )}

            {/* Solar Low-Thermal Gold Ring */}
            {globeMode === 'Solar' && (
              <circle cx="320" cy="228" r="134" fill="none" stroke="#facc15" strokeWidth="1.3" strokeDasharray="8 6" opacity="0.6" />
            )}

            {/* Holo Desk AR Perspective Spatial Grid */}
            {globeOverlay === 'holodesk' && (
              <g stroke="#34f5a8" strokeWidth="0.9" opacity="0.5">
                <ellipse cx="320" cy="286" rx="126" ry="22" fill="rgba(52,245,168,0.08)" />
                <ellipse cx="320" cy="286" rx="82" ry="14" fill="none" />
                <line x1="210" y1="286" x2="430" y2="286" />
                <line x1="258" y1="268" x2="382" y2="304" />
                <line x1="382" y1="268" x2="258" y2="304" />
              </g>
            )}

            {/* Form Coach Posture Alignment Guide */}
            {globeOverlay === 'formcoach' && (
              <g stroke="#22d3ee" strokeWidth="1.1" opacity="0.7">
                <line x1="320" y1="90" x2="320" y2="296" strokeDasharray="4 4" />
                <line x1="246" y1="168" x2="394" y2="168" strokeDasharray="3 3" />
                <rect x="252" y="102" width="136" height="192" rx="12" fill="none" stroke="#34f5a8" strokeDasharray="10 8" />
              </g>
            )}

            {/* HoloCAD 3D RGB Coordinate Triad */}
            {globeOverlay === 'holocad' && (
              <g strokeWidth="1.8" strokeLinecap="round" fontFamily="monospace" fontSize="9">
                <line x1="218" y1="274" x2="254" y2="274" stroke="#fb7185" />
                <text x="258" y="277" fill="#fb7185">X</text>
                <line x1="218" y1="274" x2="218" y2="238" stroke="#34f5a8" />
                <text x="214" y="233" fill="#34f5a8">Y</text>
                <line x1="218" y1="274" x2="196" y2="292" stroke="#38bdf8" />
                <text x="186" y="297" fill="#38bdf8">Z</text>
              </g>
            )}
          </g>

          {/* Glowing Tilted Equator Orbit */}
          <ellipse
            cx="320"
            cy="230"
            rx="164"
            ry="26"
            fill="none"
            stroke="url(#vgEquator)"
            strokeWidth="1.7"
            opacity="0.92"
          />

          {/* Surface constellation nodes */}
          <g opacity="0.75">
            <circle cx="236" cy="166" r="2" fill="#5efce8" />
            <circle cx="404" cy="176" r="2" fill="#e879f9" />
            <circle cx="222" cy="276" r="2" fill="#fb923c" />
            <circle cx="416" cy="274" r="2" fill="#67e8f9" />
          </g>
        </g>

        {/* ================================================================
            REAL HIGH-RES TRANSPARENT VANELLOPE / KALYX ROBOT ARTWORK
           ================================================================ */}
        <g className={avatarAnimClass}>
          {/* Ground reflection halo under hover thrusters */}
          <ellipse cx="324" cy="296" rx="46" ry="9" fill={coreColor} opacity="0.24" filter="url(#vgGlowSoft)" />

          {/* Suit Overdrive Energy Aura Ring */}
          {suitBoost && (
            <circle
              cx="320"
              cy="192"
              r="98"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="1.6"
              strokeDasharray="14 8"
              opacity="0.75"
              filter="url(#vgGlow)"
            />
          )}

          {/* Native Transparent RGBA Vanellope Robot Sprite (720x720) */}
          <image
            href="/vanellope-robot.png"
            x="194"
            y="72"
            width="234"
            height="234"
            preserveAspectRatio="xMidYMid meet"
            style={{
              filter: isKalyx
                ? 'hue-rotate(-145deg) saturate(1.22) contrast(1.06) brightness(0.95) drop-shadow(0 0 14px rgba(251, 146, 60, 0.45))'
                : suitBoost
                  ? 'brightness(1.08) drop-shadow(0 0 18px rgba(250, 204, 21, 0.55))'
                  : 'drop-shadow(0 0 14px rgba(34, 211, 238, 0.34))',
              transition: 'filter 320ms ease',
            }}
          />

          {/* Subtle Coffee Action Badge beside hand */}
          {action === 'coffee' && (
            <g transform="translate(226, 166)">
              <rect x="0" y="6" width="16" height="15" rx="3.5" fill="#fb923c" stroke="#fef3c7" strokeWidth="1.2" />
              <path d="M 4 2 Q 5 -2 4 -5 M 10 2 Q 11 -2 10 -5" stroke="#fef3c7" strokeWidth="1.2" fill="none" />
            </g>
          )}
        </g>

        {/* ================================================================
            PRECISION ROBOT SUBSYSTEM CALLOUTS (Anchored to vanellope-robot.png!)
           ================================================================ */}
        <g fontFamily="ui-monospace, SFMono-Regular, monospace">
          {/* 1. Optical Visor -> Face Visor */}
          <polyline points="295,134 204,88 122,88" fill="none" stroke="rgba(94, 252, 232, 0.72)" strokeWidth="1" />
          <circle cx="295" cy="134" r="2.6" fill="#5efce8" filter="url(#vgGlow)" />
          <text x="116" y="84" textAnchor="end" fontSize="10.5" fill="#bae6fd" fontWeight="600">
            Optical Visor
          </text>
          <text x="116" y="96" textAnchor="end" fontSize="8.5" fill="#7da5c4">
            {visorStatus}
          </text>

          {/* 2. Voice Cortex -> Right Ear Audio Pod */}
          <polyline points="341,128 436,88 518,88" fill="none" stroke="rgba(56, 189, 248, 0.72)" strokeWidth="1" />
          <circle cx="341" cy="128" r="2.6" fill="#38bdf8" filter="url(#vgGlow)" />
          <text x="524" y="84" textAnchor="start" fontSize="10.5" fill="#bae6fd" fontWeight="600">
            Voice Cortex
          </text>
          <text x="524" y="96" textAnchor="start" fontSize="8.5" fill="#7da5c4">
            {voiceStatus}
          </text>

          {/* 3. Gesture Rig -> Raised Holographic Hand Emitter */}
          <polyline points="253,177 188,364 122,364" fill="none" stroke="rgba(251, 146, 60, 0.76)" strokeWidth="1" />
          <circle cx="253" cy="177" r="2.6" fill="#fb923c" filter="url(#vgGlow)" />
          <text x="116" y="360" textAnchor="end" fontSize="10.5" fill="#fed7aa" fontWeight="600">
            Gesture Rig
          </text>
          <text x="116" y="372" textAnchor="end" fontSize="8.5" fill="#7da5c4">
            {gestureStatus}
          </text>

          {/* 4. Hover Drive -> Boot Hover Thrusters */}
          <polyline points="334,276 436,364 518,364" fill="none" stroke="rgba(232, 121, 249, 0.76)" strokeWidth="1" />
          <circle cx="334" cy="276" r="2.6" fill="#e879f9" filter="url(#vgGlow)" />
          <text x="524" y="360" textAnchor="start" fontSize="10.5" fill="#f5d0fe" fontWeight="600">
            Hover Drive
          </text>
          <text x="524" y="372" textAnchor="start" fontSize="8.5" fill="#7da5c4">
            {driveStatus}
          </text>
        </g>

        {/* Bottom Sphere Status Headline + SVG-Locked Multi-Color Waveform + Caption */}
        <text
          x="320"
          y="324"
          textAnchor="middle"
          fill="#f4fbff"
          fontSize="17"
          fontWeight="600"
          letterSpacing="0.01em"
        >
          {statusHeadline}
        </text>

        <g aria-hidden="true">
          {WAVE_HEIGHTS.map((h, i) => {
            const activeAmp = micState === 'muted' ? 0.22 : isTalking || action === 'voice' ? 1.0 : 0.62;
            const barH = Math.max(4, Math.round(h * 0.56 * activeAmp));
            const color =
              i < 10 ? '#22d3ee' : i < 21 ? '#34f5a8' : i < 26 ? '#fbbf24' : '#fb7185';
            const totalW = WAVE_HEIGHTS.length * 6 - 3;
            const x = 320 - totalW / 2 + i * 6;
            const y = 346 - barH / 2;
            return (
              <rect
                key={i}
                x={x}
                y={y}
                width="2.8"
                height={barH}
                rx="1.4"
                fill={color}
                className="vnl-eq-bar"
                style={
                  {
                    transformBox: 'fill-box',
                    transformOrigin: 'center',
                    '--bar-dur': `${0.75 + (i % 5) * 0.16}s`,
                    '--bar-delay': `${(i % 7) * 85}ms`,
                  } as React.CSSProperties
                }
              />
            );
          })}
        </g>

        <text
          x="320"
          y="376"
          textAnchor="middle"
          fill="#9ab8d4"
          fontSize="11"
          fontWeight="500"
        >
          {isKalyx
            ? `Kalyx · Tactical Core · ${modeMeta.badge}`
            : modeMeta.caption}
        </text>
      </svg>
    </div>
  );
};
