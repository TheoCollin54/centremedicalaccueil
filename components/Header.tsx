
import React, { useState, useEffect } from 'react';
import { Settings } from 'lucide-react';

interface HeaderProps {
  onAdminClick?: () => void;
  hideAdminButton?: boolean;
  hideDate?: boolean;
}

export const Header: React.FC<HeaderProps> = ({ onAdminClick, hideAdminButton = false, hideDate = false }) => {
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setDate(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formattedDate = date.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });

  const formattedTime = date.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit'
  });

  return (
    <header className="relative w-full min-h-[112px] px-8 py-6 flex flex-col items-center justify-center gap-3 transition-all duration-300 z-40 shrink-0">
      
      {/* Admin Button - Hidden if hideAdminButton is true (PMR Mode moves it to Footer) */}
      {onAdminClick && !hideAdminButton && (
        <button 
          onClick={onAdminClick}
          className="absolute top-6 left-6 text-slate-300 hover:text-blue-700 active:scale-90 transition-colors p-3"
          aria-label="Mode Administrateur"
        >
          <Settings size={36} />
        </button>
      )}

      {/* Date & Time Widget - Hidden if hideDate is true (e.g. Home screen has big clock or PMR zone has its own) */}
      {!hideDate && (
        <div className="absolute top-6 right-8 flex flex-col items-end z-10 animate-in fade-in">
          <span className="text-4xl font-bold text-blue-800 leading-none tracking-tight">
            {formattedTime}
          </span>
          <span className="text-slate-500 text-xl font-medium mt-1">
            {formattedDate}
          </span>
        </div>
      )}

      {/* For PMR Mode, if we are not on Home, show a simple title to fill the top of the interaction zone */}
      <div className="block md:hidden"></div>
    </header>
  );
};
