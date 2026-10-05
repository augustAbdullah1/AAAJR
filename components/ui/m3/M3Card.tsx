import React, { ReactNode } from 'react';

interface M3CardProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  icon?: ReactNode;
  className?: string;
  variant?: 'elevated' | 'filled' | 'outlined';
}

export const M3Card: React.FC<M3CardProps> = ({
  children,
  title,
  subtitle,
  icon,
  className = '',
  variant = 'filled'
}) => {
  const variantStyles = {
    elevated: 'bg-white dark:bg-[#1c1c1e] shadow-[0_2px_8px_rgba(0,0,0,0.06),0_1px_2px_rgba(0,0,0,0.04)] dark:shadow-[0_4px_20px_rgba(0,0,0,0.6)] border border-slate-200/60 dark:border-white/[0.08]',
    filled: 'bg-[#f0f4f9] dark:bg-[#1c1c1e] border border-slate-200/40 dark:border-white/[0.07]',
    outlined: 'bg-transparent border border-slate-300/80 dark:border-white/15'
  }[variant];

  return (
    <div className="space-y-2 w-full">
      {(title || icon) && (
        <div className="flex items-center gap-2 px-3 pt-1">
          {icon && <span className="text-[#0b57d0] dark:text-[#a8c7fa]">{icon}</span>}
          <div>
            <h3 className="text-[13px] font-bold tracking-normal text-[#0b57d0] dark:text-[#a8c7fa]">
              {title}
            </h3>
            {subtitle && (
              <p className="text-[11px] text-[#444746] dark:text-[#8e918f] font-normal">{subtitle}</p>
            )}
          </div>
        </div>
      )}
      <div
        className={`rounded-[24px] overflow-hidden divide-y divide-slate-200/50 dark:divide-white/[0.05] transition-all duration-200 ${variantStyles} ${className}`}
      >
        {children}
      </div>
    </div>
  );
};

export default M3Card;

