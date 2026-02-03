
import React, { useState, useEffect } from 'react';
import { MousePointer2 } from 'lucide-react';

export const Screensaver: React.FC = () => {
  const [date, setDate] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => {
      setDate(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedTime = date.toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit'
  });

  const formattedDate = date.toLocaleDateString('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  return (
    <div className="fixed inset-0 z-[200] bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 flex flex-col items-center justify-center gap-16 text-white p-8 overflow-hidden animate-in fade-in duration-1000">
      
      {/* Background decoration elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[40vw] h-[40vw] bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* 1. Header Section */}
      <div className="relative z-10 text-center space-y-4">
        <h2 className="text-6xl md:text-7xl font-black tracking-tighter text-white animate-in slide-in-from-top duration-700 uppercase">
          Bienvenue dans votre<br />
          <span className="text-white">Centre Médical</span>
        </h2>
        <p className="text-xl md:text-2xl font-light tracking-[0.4em] text-blue-100/40 uppercase">
          Espace de santé connecté
        </p>
      </div>

      {/* 2. Clock section */}
      <div className="relative z-10 flex flex-col items-center text-center">
        <p className="text-2xl md:text-3xl font-medium text-blue-100/60 capitalize mb-2">
          {formattedDate}
        </p>
        <h1 className="text-8xl md:text-9xl font-black leading-none tracking-tighter text-white drop-shadow-2xl">
          {formattedTime}
        </h1>
      </div>

      {/* 3. CTA section */}
      <div className="relative z-10 flex flex-col items-center gap-6 animate-pulse-soft mt-8">
         <div className="w-20 h-20 rounded-full border-2 border-blue-200/20 flex items-center justify-center bg-white/5 backdrop-blur-md">
            <MousePointer2 size={40} className="text-blue-200" />
         </div>
         <p className="text-2xl md:text-3xl font-bold tracking-tight text-white/95 drop-shadow-lg uppercase">
           Touchez l'écran pour commencer
         </p>
      </div>

    </div>
  );
};
