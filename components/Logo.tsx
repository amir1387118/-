
import React from 'react';

interface LogoProps {
  className?: string;
  showTagline?: boolean;
}

const Logo: React.FC<LogoProps> = ({ className = "h-16", showTagline = false }) => {
  return (
    <div className={`flex flex-col items-center justify-center relative select-none ${className}`}>
      {/* Container for the logo matching the decorative style provided */}
      <div className="relative group px-8">
        {/* Top Decorative Line */}
        <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-8 h-[1px] bg-yellow-500/50"></div>
        <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-yellow-500/50"></div>

        <div className="flex items-center gap-3">
            {/* Left Ornament (Decorative curves simulated with SVG) */}
            <svg viewBox="0 0 50 50" className="w-10 h-10 text-yellow-500/40">
                {/* Fixed duplicate fill attribute by removing fill="currentColor" and keeping fill="none" for stroke path */}
                <path d="M40,10 C45,15 45,35 40,40 M30,15 C35,20 35,30 30,35" fill="none" stroke="currentColor" strokeWidth="1"/>
                <circle cx="10" cy="25" r="2" fill="currentColor" />
            </svg>

            {/* Central Typography */}
            <div className="flex flex-col items-center">
                <h1 className="text-4xl md:text-5xl font-serif tracking-[0.2em] gold-text font-light mb-[-4px]">
                    MELORIN
                </h1>
                <div className="w-full h-[1px] bg-gradient-to-r from-transparent via-yellow-500/40 to-transparent"></div>
                <p className="text-[9px] md:text-[10px] text-yellow-100/60 tracking-widest mt-1 font-serif uppercase">
                   Your brilliance is our specialty
                </p>
            </div>

            {/* Right Ornament */}
            <svg viewBox="0 0 50 50" className="w-10 h-10 text-yellow-500/40 rotate-180">
                {/* Fixed duplicate fill attribute by removing fill="currentColor" and keeping fill="none" for stroke path */}
                <path d="M40,10 C45,15 45,35 40,40 M30,15 C35,20 35,30 30,35" fill="none" stroke="currentColor" strokeWidth="1"/>
                <circle cx="10" cy="25" r="2" fill="currentColor" />
            </svg>
        </div>

        {/* Bottom Decorative Line */}
        <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-[1px] bg-yellow-500/50"></div>
        <div className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-yellow-500/50"></div>
      </div>
    </div>
  );
};

export default Logo;
