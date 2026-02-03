
import React, { useEffect, useState } from 'react';
import { getDocuments, getRules, getCenterMap, getSpecialties, getDoctors, getPracticalInfo } from '../utils/storage';

interface HomeScreenProps {
  onStart: () => void;
  onSpecialties: () => void;
  onDocuments: () => void;
  onPracticalInfo: () => void;
  onRules: () => void;
  onMap: () => void;
  onSchedules: () => void;
}

interface MenuTileProps {
  title: string;
  subtitle?: string;
  onClick: () => void;
  primary?: boolean;
}

const MenuTile: React.FC<MenuTileProps> = ({ title, subtitle, onClick, primary = false }) => (
  <button 
    onClick={onClick}
    className={`
      group relative flex flex-col items-center justify-center overflow-hidden rounded-[2.5rem] 
      bg-gradient-to-br from-blue-900 via-blue-700 to-slate-700
      shadow-[0_20px_50px_-12px_rgba(0,0,0,0.4)] 
      transition-all duration-500 active:scale-95 hover:shadow-[0_30px_60px_-15px_rgba(0,0,0,0.5)] 
      hover:brightness-110
      h-52 md:h-64 ${primary ? 'col-span-full' : ''}
      border-2 border-white/20
    `}
  >
    {/* Texture layer: Subtle carbon fibre pattern */}
    <div className="absolute inset-0 opacity-[0.04] pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')]" />

    <div className="relative z-10 flex flex-col items-center text-center px-8 leading-tight">
      <span className="font-black uppercase tracking-tighter text-4xl md:text-5xl text-white mb-1 drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]">
        {title}
      </span>
      {subtitle && (
        <span className="mt-2 text-xl md:text-2xl font-bold text-blue-50/60 uppercase tracking-tight max-w-full line-clamp-2">
          {subtitle}
        </span>
      )}
    </div>
    
    {/* Gloss effect on hover */}
    <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
    
    {/* Light sweep animation */}
    <div className="absolute -inset-full h-full w-1/2 z-5 block transform -skew-x-12 bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-[sweep_2s_ease-in-out_infinite] pointer-events-none" />
    
    <style dangerouslySetInnerHTML={{ __html: `
      @keyframes sweep {
        0% { left: -100%; }
        50% { left: 100%; }
        100% { left: 100%; }
      }
    `}} />
  </button>
);

export const HomeScreen: React.FC<HomeScreenProps> = ({ 
  onStart, 
  onSpecialties, 
  onDocuments, 
  onPracticalInfo,
  onRules, 
  onMap,
  onSchedules 
}) => {
  const [date, setDate] = useState(new Date());
  const [hasDocuments, setHasDocuments] = useState(false);
  const [hasPracticalInfo, setHasPracticalInfo] = useState(false);
  const [hasRules, setHasRules] = useState(false);
  const [hasMap, setHasMap] = useState(false);
  const [hasPopulatedSpecialties, setHasPopulatedSpecialties] = useState(false);
  const [specialtiesList, setSpecialtiesList] = useState<string[]>([]);
  const [practicalInfoList, setPracticalInfoList] = useState<string[]>([]);
  const [documentsList, setDocumentsList] = useState<string[]>([]);

  useEffect(() => {
    const docsData = getDocuments();
    setHasDocuments(docsData.length > 0);
    setDocumentsList(docsData.map(d => d.title));

    const pInfos = getPracticalInfo();
    setHasPracticalInfo(pInfos.length > 0);
    setPracticalInfoList(pInfos.map(i => i.title));
    
    setHasRules(getRules().length > 0);
    setHasMap(!!getCenterMap());
    
    const specs = getSpecialties();
    const docs = getDoctors();
    const populated = specs.filter(s => docs.some(d => d.specialty === s.name && d.active));
    
    setHasPopulatedSpecialties(populated.length > 0);
    setSpecialtiesList(populated.map(s => s.name));

    const timer = setInterval(() => setDate(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedDateFull = date.toLocaleDateString('fr-FR', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
  });

  const formattedTimeBig = date.toLocaleTimeString('fr-FR', {
    hour: '2-digit', minute: '2-digit'
  });

  const getSpecialtiesSubtitle = () => {
    if (specialtiesList.length === 0) return "";
    const topThree = specialtiesList.slice(0, 3);
    return `(${topThree.join(', ')})`;
  };

  const getPracticalSubtitle = () => {
    if (practicalInfoList.length === 0) return "";
    const topThree = practicalInfoList.slice(0, 3);
    return `(${topThree.join(', ')})`;
  };

  const getDocumentsSubtitle = () => {
    if (documentsList.length === 0) return "";
    const topThree = documentsList.slice(0, 3);
    return `(${topThree.join(', ')})`;
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 gap-8 animate-in fade-in zoom-in duration-500">
      <div className="text-center space-y-4 max-w-5xl mb-2 w-full">
        <h2 className="text-5xl md:text-7xl font-black text-slate-800 leading-tight tracking-tighter py-4 uppercase">
          Bienvenue dans votre<br/>Centre Médical
        </h2>
        
        <div className="py-4">
            <div 
              className="inline-flex flex-col items-center justify-center bg-white border-[6px] border-transparent bg-clip-padding shadow-[0_30px_60px_-15px_rgba(30,58,138,0.15)] rounded-[3.5rem] px-24 py-14"
              style={{
                backgroundImage: 'linear-gradient(white, white), linear-gradient(135deg, #1e3a8a 0%, #1d4ed8 50%, #334155 100%)',
                backgroundOrigin: 'border-box',
                backgroundClip: 'padding-box, border-box'
              }}
            >
                <div className="relative">
                  {/* Clean gradient on text, no texture */}
                  <span 
                    className="text-9xl md:text-[10rem] font-black bg-clip-text text-transparent tracking-tighter leading-none block drop-shadow-sm bg-gradient-to-br from-blue-900 via-blue-700 to-slate-700"
                  >
                    {formattedTimeBig}
                  </span>
                </div>
                <span className="text-2xl md:text-3xl text-slate-500 capitalize font-bold mt-4 tracking-[0.3em] uppercase">
                  {formattedDateFull}
                </span>
            </div>
        </div>
      </div>

      <div className="w-full max-w-6xl grid grid-cols-2 gap-8 mt-4 pb-12">
        <MenuTile 
          primary 
          title="Prendre rendez-vous" 
          onClick={onStart} 
        />
        
        <MenuTile 
          title="Horaires" 
          onClick={onSchedules} 
        />
        
        {hasPopulatedSpecialties && (
          <MenuTile 
            title="Spécialités" 
            subtitle={getSpecialtiesSubtitle()}
            onClick={onSpecialties} 
          />
        )}
        
        {hasPracticalInfo && (
          <MenuTile 
            title="Infos pratiques" 
            subtitle={getPracticalSubtitle()}
            onClick={onPracticalInfo} 
          />
        )}
        
        {hasMap && (
          <MenuTile 
            title="Plan du centre" 
            onClick={onMap} 
          />
        )}
        
        {hasDocuments && (
          <MenuTile 
            title="Documents" 
            subtitle={getDocumentsSubtitle()}
            onClick={onDocuments} 
          />
        )}
        
        {hasRules && (
          <MenuTile 
            title="Consignes" 
            onClick={onRules} 
          />
        )}
      </div>
    </div>
  );
};
