import { NOTE_STYLE_LIST, PASTEL_PALETTE } from '../../constants/palette';
import { NoteStyle, PastelColorKey } from '../../types/nook';

interface NoteStyleSelectorProps {
  value: NoteStyle;
  color: PastelColorKey;
  isDark: boolean;
  onChange: (style: NoteStyle) => void;
  compact?: boolean;
}

function MiniStylePreview({
  styleKey,
  color,
  isDark,
}: {
  styleKey: NoteStyle;
  color: PastelColorKey;
  isDark: boolean;
}) {
  const swatch = PASTEL_PALETTE[color];
  const bg = isDark ? swatch.darkPaperMid : swatch.paperMid;
  const border = isDark ? swatch.darkBorder : swatch.lightBorder;
  const fold = isDark ? swatch.darkPaperFold : swatch.paperFold;

  return (
    <div className="relative mx-auto mt-1.5 h-10 w-10">
      {styleKey === 'pinned' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1.5 left-1/2 -translate-x-1/2 z-10 h-3 w-3 rounded-full bg-[#DC2626] shadow-xs ring-1 ring-black/15"
        >
          <span className="absolute left-0.5 top-0.5 h-1 w-1 rounded-full bg-white/60" />
        </span>
      )}
      {styleKey === 'taped' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 -rotate-2 z-10 h-2 w-6 bg-[#FFFDF2]/75 dark:bg-white/30 border border-black/10"
        />
      )}
      {styleKey === 'paperclip' && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1.5 left-1.5 -rotate-6 z-10 h-4 w-2 rounded-full border-2 border-[#94A3B8]"
        />
      )}

      <div
        style={{
          backgroundColor: bg,
          borderColor: border,
          clipPath:
            styleKey === 'paperclip'
              ? 'polygon(0 0, calc(100% - 9px) 0, 100% 9px, 100% 100%, 0 100%)'
              : undefined,
        }}
        className="relative h-full w-full rounded-[2px] border shadow-xs"
      >
        {/* Tiny paper lines */}
        <div className="mx-2 mt-3 space-y-1 opacity-30">
          <div className="h-0.5 w-5 rounded bg-current" />
          <div className="h-0.5 w-4 rounded bg-current" />
        </div>

        {(styleKey === 'pinned' || styleKey === 'taped') && (
          <span
            aria-hidden="true"
            style={{ backgroundColor: fold }}
            className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-tl-[6px] border-l border-t border-black/10"
          />
        )}

        {styleKey === 'paperclip' && (
          <span
            aria-hidden="true"
            style={{ backgroundColor: fold }}
            className="absolute top-0 right-0 h-2.5 w-2.5 border-b border-l border-black/10"
          />
        )}
      </div>
    </div>
  );
}

export function NoteStyleSelector({
  value,
  color,
  isDark,
  onChange,
  compact = false,
}: NoteStyleSelectorProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Physical sticky note design"
      className={`grid gap-2 ${compact ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-4'}`}
    >
      {NOTE_STYLE_LIST.map((item) => {
        const selected = item.id === value;
        return (
          <button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(item.id)}
            className={`flex flex-col items-center rounded-[12px] border px-2.5 py-2 text-center transition-all ${
              selected
                ? 'border-[#202432] dark:border-[#F6D88B] bg-black/[0.06] dark:bg-white/[0.1] shadow-2xs'
                : 'border-black/10 dark:border-white/10 hover:bg-black/[0.03] dark:hover:bg-white/[0.05]'
            }`}
          >
            <MiniStylePreview styleKey={item.id} color={color} isDark={isDark} />
            <span className="mt-2 text-[11px] font-semibold leading-tight whitespace-nowrap">
              {item.shortLabel}
            </span>
          </button>
        );
      })}
    </div>
  );
}
