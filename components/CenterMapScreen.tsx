
import React, { useEffect, useState } from 'react';
import { Button } from './ui/Button';
import { getCenterMap } from '../utils/storage';
import { CenterMap } from '../types';
import { MapPin } from 'lucide-react';

interface CenterMapScreenProps {
  onBack: () => void;
}

export const CenterMapScreen: React.FC<CenterMapScreenProps> = ({ onBack }) => {
  const [mapData, setMapData] = useState<CenterMap | null>(null);
  useEffect(() => { setMapData(getCenterMap()); }, []);

  return (
    <div className="flex-1 flex flex-col p-6 animate-in slide-in-from-right-8 duration-500">
      <div className="mb-10 border-b-4 border-blue-600 pb-4">
         <h2 className="text-4xl font-black text-slate-800 uppercase tracking-tighter">Plan du centre</h2>
      </div>
      <div className="flex-1 flex items-center justify-center p-8 bg-slate-50 rounded-3xl border-2 border-slate-200 overflow-hidden">
        {mapData ? (
          <div className="relative w-full max-w-full rounded-2xl bg-white border-4 border-white overflow-hidden">
            <img src={mapData.imageBase64} alt="Plan du centre" className="w-full h-auto" />
            <div 
              className="absolute transform -translate-x-1/2 -translate-y-[90%] flex flex-col items-center pointer-events-none" 
              style={{ left: `${mapData.marker.x}%`, top: `${mapData.marker.y}%` }}
            >
                <div className="bg-blue-700 text-white text-[10px] font-black px-2 py-1 rounded uppercase whitespace-nowrap mb-1 animate-pulse">
                  Vous êtes ici
                </div>
                <MapPin size={32} className="text-blue-700" fill="white" />
            </div>
          </div>
        ) : <p className="text-4xl font-black text-slate-300 uppercase">Plan du centre non disponible</p>}
      </div>
      <div className="mt-8 pt-8 border-t-4 border-slate-100">
        <Button type="button" variant="outline" fullWidth onClick={onBack}>Accueil</Button>
      </div>
    </div>
  );
};
