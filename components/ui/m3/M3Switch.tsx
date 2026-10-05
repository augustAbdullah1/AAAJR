import React, { useId } from 'react';

interface M3SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  disabled?: boolean;
  color?: string;
  size?: number;
}

export const M3Switch: React.FC<M3SwitchProps> = ({
  checked,
  onChange,
  disabled = false,
  color,
  size = 22
}) => {
  const toggleId = useId();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.stopPropagation();
    if (disabled) return;
    if ('vibrate' in navigator) {
      navigator.vibrate(10);
    }
    onChange(e.target.checked);
  };

  return (
    <div 
      className={`checkbox-wrapper-5 inline-flex items-center shrink-0 select-none ${disabled ? 'opacity-40 pointer-events-none' : ''}`}
      style={{ direction: 'ltr' }}
      onClick={(e) => e.stopPropagation()}
    >
      <div 
        className="check"
        style={{
          '--size': `${size}px`,
          ...(color && checked ? { background: color } : {})
        } as React.CSSProperties}
      >
        <input
          id={toggleId}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={handleChange}
        />
        <label htmlFor={toggleId} />
      </div>
    </div>
  );
};

export default M3Switch;
