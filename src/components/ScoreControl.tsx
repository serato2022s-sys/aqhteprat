import React from 'react';
import { Minus, Plus } from 'lucide-react';
import { clampScore } from '../lib/arabic';

interface ScoreControlProps {
  label: string;
  description: string;
  value: number;
  onChange: (next: number) => void;
  accentHex?: string;
}

const QUICK_SCORES = [6, 7, 8, 8.5, 9, 9.5, 10];

export const ScoreControl: React.FC<ScoreControlProps> = ({
  label,
  description,
  value,
  onChange,
  accentHex = '#0C5E44',
}) => {
  const percent = (value / 10) * 100;

  return (
    <div className="py-4 border-b border-[#E5ECE7] dark:border-[#193A2F] last:border-b-0">
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <h4 className="text-sm font-bold text-[#10231C] dark:text-[#ECF4F0]">{label}</h4>
          <p className="text-xs text-[#5E766C] dark:text-[#8FAEA1] mt-0.5">{description}</p>
        </div>
        <div className="flex items-baseline gap-1 shrink-0 tabular-nums font-mono">
          <span className="text-2xl font-bold text-[#0C5E44] dark:text-[#E8C97A]">
            {Number.isInteger(value) ? value : value.toFixed(1)}
          </span>
          <span className="text-xs text-[#6B8278] dark:text-[#8FAEA1]">/ 10</span>
        </div>
      </div>

      {/* Tactile steppers + range slider */}
      <div className="flex items-center gap-3 mb-3">
        <button
          type="button"
          onClick={() => onChange(clampScore(value - 0.5))}
          aria-label={`إنقاص درجة ${label}`}
          className="w-11 h-11 rounded-xl border border-[#D4DFD8] dark:border-[#244B3D] bg-[#F6F8F6] dark:bg-[#0B221B] hover:bg-[#EBF2EE] dark:hover:bg-[#133328] flex items-center justify-center text-[#1B3A2E] dark:text-[#E2F0E9] shrink-0 active:scale-95 transition-transform cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>

        <input
          type="range"
          min={0}
          max={10}
          step={0.5}
          value={value}
          onChange={(e) => onChange(clampScore(parseFloat(e.target.value)))}
          aria-label={`شريط تقييم ${label}`}
          className="score-slider flex-1"
          style={{
            background: `linear-gradient(to left, ${accentHex} 0%, ${accentHex} ${percent}%, rgba(128,150,140,0.22) ${percent}%, rgba(128,150,140,0.22) 100%)`,
          }}
        />

        <button
          type="button"
          onClick={() => onChange(clampScore(value + 0.5))}
          aria-label={`زيادة درجة ${label}`}
          className="w-11 h-11 rounded-xl border border-[#D4DFD8] dark:border-[#244B3D] bg-[#F6F8F6] dark:bg-[#0B221B] hover:bg-[#EBF2EE] dark:hover:bg-[#133328] flex items-center justify-center text-[#1B3A2E] dark:text-[#E2F0E9] shrink-0 active:scale-95 transition-transform cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {/* Quick tap score selector for rapid mobile grading */}
      <div className="grid grid-cols-7 gap-1.5">
        {QUICK_SCORES.map((s) => {
          const active = Math.abs(value - s) < 0.01;
          return (
            <button
              key={s}
              type="button"
              onClick={() => onChange(s)}
              className={`min-h-[38px] rounded-lg text-xs font-mono font-semibold tabular-nums cursor-pointer transition-colors ${
                active
                  ? 'bg-[#0C5E44] text-white dark:bg-[#D4AF59] dark:text-[#051A13]'
                  : 'bg-[#F0F4F1] dark:bg-[#0F2A21] text-[#355246] dark:text-[#B4CEC3] hover:bg-[#E2EBE5] dark:hover:bg-[#173A2E]'
              }`}
            >
              {s}
            </button>
          );
        })}
      </div>
    </div>
  );
};
