import React, { useId } from 'react';
import { PASTEL_PALETTE } from '../../constants/palette';
import { NoteStyle, PastelColorKey } from '../../types/nook';

interface PhysicalStickyNoteProps {
  noteStyle: NoteStyle;
  color: PastelColorKey;
  isDark: boolean;
  selected?: boolean;
  compact?: boolean;
  className?: string;
  inlineStyle?: React.CSSProperties;
  onClick?: () => void;
  topBar?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Lightweight inline SVG accessories rendered strictly with pointer-events-none
 * so they never interfere with text editing, dragging, clicking, or resizing.
 */
function RedPushpinAccessory({ compact }: { compact?: boolean }) {
  const uid = useId();
  const capId = `pinCap-${uid}`;
  const stemId = `pinStem-${uid}`;
  const shadowId = `pinShadow-${uid}`;
  const sizeClass = compact ? 'h-8 w-8 -top-3' : 'h-10 w-10 -top-4';
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute left-1/2 -translate-x-1/2 z-20 ${sizeClass}`}
    >
      <svg viewBox="0 0 48 48" className="h-full w-full overflow-visible">
        <defs>
          <radialGradient id={capId} cx="35%" cy="30%" r="70%">
            <stop offset="0%" stopColor="#FF9696" />
            <stop offset="38%" stopColor="#E12D2D" />
            <stop offset="82%" stopColor="#A61B1B" />
            <stop offset="100%" stopColor="#721111" />
          </radialGradient>
          <linearGradient id={stemId} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8F1717" />
            <stop offset="45%" stopColor="#DF3333" />
            <stop offset="100%" stopColor="#6E1010" />
          </linearGradient>
          <radialGradient id={shadowId} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="rgba(32,36,50,0.34)" />
            <stop offset="70%" stopColor="rgba(32,36,50,0.12)" />
            <stop offset="100%" stopColor="rgba(32,36,50,0)" />
          </radialGradient>
        </defs>

        {/* Cast shadow onto paper */}
        <ellipse cx="29" cy="34" rx="11" ry="5.5" transform="rotate(14 29 34)" fill={`url(#${shadowId})`} />

        {/* Needle pinhole + steel tip */}
        <circle cx="24" cy="34.5" r="1.5" fill="rgba(32,36,50,0.35)" />
        <path d="M23.2 27.5 L24 34.5 L24.8 27.5 Z" fill="#94A3B8" />

        {/* Base plastic collar */}
        <ellipse cx="24" cy="26.5" rx="7.5" ry="3.2" fill="#991B1B" />
        <ellipse cx="24" cy="25.6" rx="7.2" ry="2.8" fill="#DC2626" />

        {/* Tapered neck */}
        <path d="M19.8 16.5 L28.2 16.5 L26.5 25.2 L21.5 25.2 Z" fill={`url(#${stemId})`} />

        {/* Top head cap */}
        <ellipse cx="24" cy="14" rx="10.2" ry="6.2" fill="#881313" />
        <ellipse cx="24" cy="12.6" rx="10" ry="5.9" fill={`url(#${capId})`} />
        {/* Specular highlight */}
        <ellipse
          cx="20.6"
          cy="10.8"
          rx="3.6"
          ry="1.6"
          transform="rotate(-14 20.6 10.8)"
          fill="rgba(255,255,255,0.52)"
        />
      </svg>
    </div>
  );
}

function AdhesiveTapeAccessory({ isDark, compact }: { isDark: boolean; compact?: boolean }) {
  const uid = useId();
  const sheenId = `tapeSheen-${uid}`;
  const sizeClass = compact ? 'w-20 h-6 -top-2.5' : 'w-28 h-7 -top-3';
  const baseFill = isDark ? 'rgba(244, 239, 224, 0.24)' : 'rgba(255, 252, 238, 0.68)';
  const edgeStroke = isDark ? 'rgba(255,255,255,0.18)' : 'rgba(186, 174, 145, 0.35)';

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute left-1/2 -translate-x-1/2 -rotate-[1.6deg] z-20 ${sizeClass}`}
    >
      <svg viewBox="0 0 120 32" preserveAspectRatio="none" className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id={sheenId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(255,255,255,0.45)" />
            <stop offset="48%" stopColor="rgba(255,255,255,0.06)" />
            <stop offset="70%" stopColor="rgba(255,255,255,0.28)" />
            <stop offset="100%" stopColor="rgba(255,255,255,0.05)" />
          </linearGradient>
        </defs>
        {/* Soft shadow beneath tape */}
        <polygon
          points="4,6 116,6 113,10 116,14 113,18 116,22 114,27 5,27 2,22 5,18 2,14 5,10"
          transform="translate(0, 2.5)"
          fill="rgba(32,36,50,0.10)"
        />
        {/* Main serrated tape body */}
        <polygon
          points="4,4 116,4 113,8.5 116,13 113,17.5 116,22 114,26 5,26 2,21.5 5,17 2,12.5 5,8"
          fill={baseFill}
          stroke={edgeStroke}
          strokeWidth="0.9"
        />
        <polygon
          points="4,4 116,4 113,8.5 116,13 113,17.5 116,22 114,26 5,26 2,21.5 5,17 2,12.5 5,8"
          fill={`url(#${sheenId})`}
        />
        {/* Subtle adhesive crease line */}
        <line
          x1="12"
          y1="6"
          x2="108"
          y2="6"
          stroke="rgba(255,255,255,0.35)"
          strokeWidth="0.7"
        />
      </svg>
    </div>
  );
}

function SilverPaperclipAccessory({ compact }: { compact?: boolean }) {
  const uid = useId();
  const metalId = `clipMetal-${uid}`;
  const sizeClass = compact ? 'w-7 h-12 -top-3.5 left-4' : 'w-8 h-14 -top-4 left-6';
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute -rotate-[7deg] z-20 ${sizeClass}`}
    >
      <svg viewBox="0 0 36 68" className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id={metalId} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F8FAFC" />
            <stop offset="30%" stopColor="#94A3B8" />
            <stop offset="60%" stopColor="#E2E8F0" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>
        </defs>
        {/* Drop shadow on paper */}
        <path
          d="M11 24 V49 A7 7 0 0 0 25 49 V16 A10 10 0 0 0 5 16 V45"
          transform="translate(2, 2.5)"
          fill="none"
          stroke="rgba(32,36,50,0.22)"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        {/* Metallic wire body */}
        <path
          d="M11 24 V49 A7 7 0 0 0 25 49 V16 A10 10 0 0 0 5 16 V45"
          fill="none"
          stroke={`url(#${metalId})`}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Specular wire highlight */}
        <path
          d="M10.4 24 V49 A7 7 0 0 0 24.4 49 V16 A10 10 0 0 0 5.4 16 V43"
          fill="none"
          stroke="rgba(255,255,255,0.68)"
          strokeWidth="0.9"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
}

function CurledBottomRightCorner({
  foldColor,
  compact,
}: {
  foldColor: string;
  compact?: boolean;
}) {
  const dim = compact ? 'h-5 w-5' : 'h-7 w-7';
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none select-none absolute bottom-0 right-0 z-10 ${dim}`}
    >
      <svg viewBox="0 0 32 32" className="h-full w-full">
        {/* Soft shadow behind lifted curl */}
        <path d="M32 4 Q22 24 4 32 L32 32 Z" fill="rgba(32,36,50,0.14)" />
        {/* Curled paper lip */}
        <path
          d="M32 0 C29 14 17 24 0 32 C12 29 24 19 32 0 Z"
          fill={foldColor}
          stroke="rgba(32,36,50,0.08)"
          strokeWidth="0.6"
        />
      </svg>
    </div>
  );
}

function FoldedUpperRightCorner({
  foldColor,
  compact,
}: {
  foldColor: string;
  compact?: boolean;
}) {
  const dim = compact ? 20 : 26;
  return (
    <div
      aria-hidden="true"
      style={{ width: dim, height: dim }}
      className="pointer-events-none select-none absolute top-0 right-0 z-10"
    >
      <svg viewBox="0 0 28 28" className="h-full w-full overflow-visible">
        {/* Shadow cast by dog-ear onto note */}
        <polygon points="0,0 28,28 -2,28" fill="rgba(32,36,50,0.12)" />
        {/* Folded triangular flap */}
        <polygon
          points="0,0 28,28 0,28"
          fill={foldColor}
          stroke="rgba(32,36,50,0.09)"
          strokeWidth="0.6"
        />
      </svg>
    </div>
  );
}

export function PhysicalStickyNote({
  noteStyle,
  color,
  isDark,
  selected = false,
  compact = false,
  className = '',
  inlineStyle,
  onClick,
  topBar,
  children,
}: PhysicalStickyNoteProps) {
  const swatch = PASTEL_PALETTE[color];
  const topColor = isDark ? swatch.darkPaperTop : swatch.paperTop;
  const midColor = isDark ? swatch.darkPaperMid : swatch.paperMid;
  const bottomColor = isDark ? swatch.darkPaperBottom : swatch.paperBottom;
  const foldColor = isDark ? swatch.darkPaperFold : swatch.paperFold;
  const borderColor = isDark ? swatch.darkBorder : swatch.lightBorder;
  const inkColor = isDark ? swatch.darkInk : swatch.lightInk;

  // Clip-path trims the upper-right corner cleanly on Paperclip style so
  // even transparent Electron floating windows show a true dog-ear silhouette.
  const cornerCutPx = compact ? 20 : 26;
  const paperClipPath =
    noteStyle === 'paperclip'
      ? `polygon(0 0, calc(100% - ${cornerCutPx}px) 0, 100% ${cornerCutPx}px, 100% 100%, 0 100%)`
      : undefined;

  // Slight organic paper corner asymmetry so it never looks like a generic UI card
  const organicRadius =
    noteStyle === 'paper'
      ? '2px 4px 5px 3px'
      : noteStyle === 'pinned'
        ? '2px 3px 16px 2px'
        : noteStyle === 'taped'
          ? '3px 2px 10px 8px'
          : '2px 0px 4px 3px';

  return (
    <div
      onClick={onClick}
      style={{
        ...inlineStyle,
      }}
      className={`relative select-text ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {/* Natural lifted bottom-edge paper shadows behind the sheet */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-1 left-3 right-3 h-4 rounded-full blur-[6px] opacity-35 dark:opacity-55"
        style={{
          background: 'rgba(32, 36, 50, 0.28)',
          transform:
            noteStyle === 'pinned'
              ? 'rotate(-0.8deg)'
              : noteStyle === 'taped'
                ? 'rotate(0.7deg)'
                : 'rotate(-0.3deg)',
        }}
      />

      {/* Decorative Physical Accessories (positioned relative to paper top, non-interactive) */}
      {noteStyle === 'pinned' && <RedPushpinAccessory compact={compact} />}
      {noteStyle === 'taped' && <AdhesiveTapeAccessory isDark={isDark} compact={compact} />}
      {noteStyle === 'paperclip' && <SilverPaperclipAccessory compact={compact} />}

      {/* Main Physical Paper Sheet */}
      <div
        style={{
          background: `linear-gradient(172deg, ${topColor} 0%, ${midColor} 36%, ${bottomColor} 100%)`,
          borderColor,
          color: inkColor,
          borderRadius: organicRadius,
          clipPath: paperClipPath,
          boxShadow: selected
            ? `0 12px 28px rgba(32, 36, 50, ${isDark ? '0.45' : '0.14'}), 0 0 0 2px ${isDark ? '#F6D88B' : '#202432'}`
            : `0 6px 16px rgba(32, 36, 50, ${isDark ? '0.38' : '0.09'}), 0 1px 3px rgba(32, 36, 50, ${isDark ? '0.24' : '0.06'})`,
        }}
        className="relative h-full w-full border transition-shadow duration-150 overflow-hidden"
      >
        {/* Top sticky adhesive band shading */}
        <div
          aria-hidden="true"
          style={{
            backgroundColor: isDark ? 'rgba(0,0,0,0.14)' : 'rgba(32,36,50,0.035)',
          }}
          className={`pointer-events-none absolute inset-x-0 top-0 ${compact ? 'h-6' : 'h-8'}`}
        />

        {/* Ultra-lightweight horizontal paper grain overlay */}
        <div
          aria-hidden="true"
          style={{
            backgroundImage: isDark
              ? 'repeating-linear-gradient(0deg, rgba(255,255,255,0.015) 0px, rgba(255,255,255,0.015) 1px, transparent 1px, transparent 4px)'
              : 'repeating-linear-gradient(0deg, rgba(32,36,50,0.018) 0px, rgba(32,36,50,0.018) 1px, transparent 1px, transparent 4px)',
          }}
          className="pointer-events-none absolute inset-0"
        />

        {/* Style-specific physical corner details */}
        {noteStyle === 'pinned' && (
          <CurledBottomRightCorner foldColor={foldColor} compact={compact} />
        )}
        {noteStyle === 'taped' && (
          <CurledBottomRightCorner foldColor={foldColor} compact={compact} />
        )}
        {noteStyle === 'paperclip' && (
          <FoldedUpperRightCorner foldColor={foldColor} compact={compact} />
        )}

        {/* Content Stack */}
        <div
          className={`relative z-10 flex h-full flex-col justify-between ${
            compact ? 'px-4 pb-3.5 pt-5' : 'px-6 pb-5 pt-7'
          }`}
        >
          {topBar}
          {children}
        </div>
      </div>
    </div>
  );
}
