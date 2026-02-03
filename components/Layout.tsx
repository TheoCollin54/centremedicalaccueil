
import React from 'react';
import { Accessibility, Settings } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  isAccessible: boolean;
  onToggleAccessibility: () => void;
  onAdminClick?: () => void;
}

export const Layout: React.FC<LayoutProps> = ({ 
  children, 
  isAccessible, 
  onToggleAccessibility,
  onAdminClick 
}) => {
  // Get time for the accessible display zone
  const [time, setTime] = React.useState(new Date());
  React.useEffect(() => {
    const t = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className={`h-full bg-slate-50 flex flex-col relative overflow-hidden transition-all duration-300 ${isAccessible ? 'accessible-mode' : ''}`}>
      {/* Top Decoration Bar with Screensaver Gradient */}
      <div className="absolute top-0 left-0 w-full h-3 bg-gradient-to-r from-blue-950 via-blue-900 to-slate-900 z-[60] shadow-sm" />
      
      {/* PMR Informational Top Zone (Unreachable but visible) */}
      {isAccessible && (
        <div className="fixed top-0 left-0 w-full h-[50vh] bg-blue-950 flex flex-col items-center justify-center p-12 text-white overflow-hidden pointer-events-none z-0">
          <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-blue-400/10 rounded-full blur-3xl" />
          <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-blue-600/10 rounded-full blur-3xl" />
          
          <div className="relative z-10 flex flex-col items-center gap-6">
            <h1 className="text-6xl font-black tracking-tight text-center uppercase">
              Centre Médical
            </h1>
            <div className="flex flex-col items-center gap-2 opacity-80">
               <div className="text-5xl font-black text-blue-100">
                 {time.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
               </div>
               <span className="text-2xl uppercase tracking-[0.3em] font-bold">{time.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}</span>
            </div>
          </div>

          <div className="absolute bottom-8 left-0 w-full text-center">
             <span className="text-blue-300/40 text-xl font-bold uppercase tracking-[0.3em]">Zone tactile ci-dessous</span>
          </div>
        </div>
      )}

      {/* Scrollable Main Content */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden w-full scroll-smooth flex flex-col relative z-10" id="main-scroll-container">
        <main className="w-full max-w-7xl mx-auto flex flex-col min-h-full pb-32 transition-all duration-500 px-4 md:px-8">
          {children}
        </main>
      </div>

      {/* Footer Navigation Bar - Fixed at bottom */}
      <div className="shrink-0 z-[70] bg-white border-t-2 border-slate-200 p-4 shadow-[0_-4px_20px_-5px_rgba(0,0,0,0.1)] flex items-center justify-center gap-4">
        
        {/* Admin Button */}
        {isAccessible && onAdminClick && (
          <button 
            onClick={onAdminClick}
            className="flex items-center justify-center w-20 h-20 rounded-2xl bg-slate-100 text-slate-500 hover:bg-slate-200 border-2 border-slate-200"
            aria-label="Administration"
          >
            <Settings size={40} />
          </button>
        )}

        <button 
          onClick={onToggleAccessibility}
          className={`
            flex-1 max-w-md flex items-center justify-center gap-4 px-8 py-4 rounded-2xl font-black text-2xl uppercase transition-all duration-300 shadow-lg
            ${isAccessible 
              ? 'bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 text-white ring-4 ring-blue-700/30 h-24' 
              : 'bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 text-white h-20 rounded-full opacity-90 hover:opacity-100'
            }
          `}
          aria-label={isAccessible ? "Désactiver le mode accessible" : "Activer le mode accessible"}
        >
          <Accessibility size={isAccessible ? 48 : 36} />
          {isAccessible ? 'Standard' : 'Accessible'}
        </button>
      </div>
    </div>
  );
};
