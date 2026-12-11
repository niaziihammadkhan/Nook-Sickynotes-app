import { Check } from 'lucide-react';
import { ACCENT_SWATCH_LIST, PASTEL_LIST } from '../../constants/palette';
import { PastelColorKey } from '../../types/nook';

interface ColorSwatchPickerProps {
  value: PastelColorKey;
  onChange: (color: PastelColorKey) => void;
  size?: 'sm' | 'md';
  label?: string;
  includeCream?: boolean;
}

export function ColorSwatchPicker({
  value,
  onChange,
  size = 'md',
  label = 'Select colour theme',
  includeCream = true,
}: ColorSwatchPickerProps) {
  const dim = size === 'sm' ? 'h-6 w-6' : 'h-7 w-7';
  const iconDim = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4 w-4';
  const list = includeCream ? PASTEL_LIST : ACCENT_SWATCH_LIST;

  return (
    <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label={label}>
      {list.map((swatch) => {
        const selected = swatch.key === value;
        return (
          <button
            key={swatch.key}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={swatch.name}
            title={swatch.name}
            onClick={() => onChange(swatch.key)}
            style={{ backgroundColor: swatch.hex }}
            className={`${dim} relative inline-flex items-center justify-center rounded-full border transition-transform duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#202432] dark:focus-visible:ring-[#F5F2EB] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FFFDF9] dark:focus-visible:ring-offset-[#202432] ${
              selected
                ? 'scale-110 border-[#202432]/60 dark:border-white/70 shadow-sm'
                : 'border-black/15 dark:border-white/20 hover:scale-105'
            }`}
          >
            {selected && <Check className={`${iconDim} text-[#202432]`} strokeWidth={2.5} />}
          </button>
        );
      })}
    </div>
  );
}
