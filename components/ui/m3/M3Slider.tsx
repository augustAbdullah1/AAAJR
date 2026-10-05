import React from 'react';

interface M3SliderProps {
  value: number;
  min: number;
  max: number;
  step?: number;
  onChange: (value: number) => void;
  label?: string;
  valueDisplay?: string;
  color?: string;
}

export const M3Slider: React.FC<M3SliderProps> = ({
  value,
  min,
  max,
  step = 1,
  onChange,
  label,
  valueDisplay,
  color = '#2563eb'
}) => {
  const percentage = Math.min(100, Math.max(0, ((value - min) / (max - min)) * 100));

  return (
    <div className="space-y-2 w-full text-start">
      {(label || valueDisplay) && (
        <div className="flex items-center justify-between text-xs font-bold text-slate-700 dark:text-slate-300 px-1">
          <span>{label}</span>
          <span className="text-blue-600 dark:text-blue-400 font-mono">
            {valueDisplay || value}
          </span>
        </div>
      )}
      <div 
        dir="ltr"
        style={{ direction: 'ltr' }}
        className="relative flex items-center h-8 cursor-pointer select-none"
      >
        {/* Inactive Track */}
        <div className="absolute inset-x-0 h-4 rounded-full bg-slate-200 dark:bg-[#2c2e36] overflow-hidden">
          {/* Active Track */}
          <div
            className="h-full bg-blue-600 dark:bg-blue-500 rounded-full transition-all duration-75"
            style={{ width: `${percentage}%`, backgroundColor: color, marginLeft: 0 }}
          />
        </div>

        {/* Real Native Range Input for accessibility and touch dragging */}
        <input
          type="range"
          dir="ltr"
          style={{ direction: 'ltr' }}
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => {
            if ('vibrate' in navigator) navigator.vibrate(4);
            onChange(Number(e.target.value));
          }}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        />

        {/* Visual M3 Thumb Indicator */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-2 h-7 rounded-full bg-white dark:bg-slate-200 shadow-md border border-slate-300 dark:border-white/20 pointer-events-none transition-all duration-75"
          style={{ left: `calc(${percentage}% - 4px)` }}
        />
      </div>
    </div>
  );
};

export default M3Slider;
