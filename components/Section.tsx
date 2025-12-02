import React from 'react';

interface SectionProps {
  id?: string;
  title?: string;
  subtitle?: string;
  className?: string;
  children: React.ReactNode;
  light?: boolean;
}

export const Section: React.FC<SectionProps> = ({ id, title, subtitle, className = "", children, light = false }) => {
  const bgClass = light ? 'bg-[#030b0a]' : 'transparent';

  return (
    <section id={id} className={`py-16 md:py-32 px-4 md:px-8 relative overflow-hidden ${bgClass} ${className}`}>
      {/* Tech Grid Background */}
      <div className="absolute inset-0 bg-grid-pattern opacity-50 pointer-events-none"></div>
      
      {/* Ambient Background Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full pointer-events-none opacity-20">
         <div className="absolute top-1/4 left-1/4 w-64 h-64 md:w-96 md:h-96 bg-emerald-900/40 rounded-full blur-[80px] md:blur-[100px]"></div>
         {!light && <div className="absolute bottom-1/4 right-1/4 w-72 h-72 md:w-[500px] md:h-[500px] bg-teal-900/30 rounded-full blur-[100px] md:blur-[120px]"></div>}
      </div>

      <div className="max-w-7xl mx-auto relative z-10">
        {(title || subtitle) && (
          <div className="mb-12 md:mb-20 text-center relative">
            {/* Decorative Icon or Line */}
            <div className="absolute left-1/2 -translate-x-1/2 -top-10 w-px h-16 md:h-20 bg-gradient-to-b from-transparent to-emerald-500/50"></div>
            
            {title && (
              <h2 className="text-3xl md:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-b from-white to-white/70 mb-4 md:mb-6 tracking-tight px-2">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-sm md:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed px-4">
                {subtitle}
              </p>
            )}
            <div className="flex justify-center mt-6 md:mt-8 gap-2 opacity-50">
              <div className="w-1 h-1 rounded-full bg-emerald-500"></div>
              <div className="w-1 h-1 rounded-full bg-emerald-500"></div>
              <div className="w-12 h-1 rounded-full bg-emerald-500"></div>
              <div className="w-1 h-1 rounded-full bg-emerald-500"></div>
              <div className="w-1 h-1 rounded-full bg-emerald-500"></div>
            </div>
          </div>
        )}
        {children}
      </div>
    </section>
  );
};