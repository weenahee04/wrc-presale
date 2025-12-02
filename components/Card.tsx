import React from 'react';

interface CardProps {
  title?: string;
  subtitle?: string;
  className?: string;
  children: React.ReactNode;
  active?: boolean;
}

export const Card: React.FC<CardProps> = ({ title, subtitle, className = "", children, active = false }) => {
  return (
    <div 
      className={`
        relative group overflow-hidden rounded-2xl transition-all duration-500
        ${active 
          ? 'bg-emerald-950/30 border-emerald-500/40 shadow-[0_0_40px_rgba(16,185,129,0.15)]' 
          : 'glass-panel hover:border-emerald-500/30 hover:bg-white/[0.03]'
        }
        ${className}
      `}
    >
      {/* Gradient Borders */}
      <div className={`absolute inset-0 border border-white/5 rounded-2xl pointer-events-none ${active ? 'border-emerald-500/20' : ''}`}></div>
      
      {(title) && (
        <div className="px-5 py-4 md:px-8 md:py-6 border-b border-white/5 flex justify-between items-center relative z-10 bg-black/20">
          <div>
            <h3 className="font-bold text-slate-100 text-lg md:text-xl tracking-tight font-display">{title}</h3>
            {subtitle && <p className="text-[10px] md:text-xs text-emerald-400 mt-1 uppercase tracking-widest font-medium">{subtitle}</p>}
          </div>
          {active && (
            <div className="flex gap-1.5">
               <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-[pulse_1.5s_infinite]"></span>
               <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-[pulse_1.5s_infinite_0.2s]"></span>
               <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-[pulse_1.5s_infinite_0.4s]"></span>
            </div>
          )}
        </div>
      )}
      
      <div className="p-5 md:p-8 relative z-10">
        {children}
      </div>
      
      {/* Glow Effect on Hover */}
      <div className="absolute -inset-[100px] bg-emerald-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700 blur-3xl pointer-events-none"></div>
    </div>
  );
};