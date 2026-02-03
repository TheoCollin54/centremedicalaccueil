
import React, { useEffect, useState } from 'react';
import { Button } from './ui/Button';
import { getSpecialties, getDoctors } from '../utils/storage';
import { Specialty } from '../types';

interface SpecialtiesScreenProps {
  onSelectSpecialty: (specialty: string) => void;
  onBack: () => void;
}

const DEFAULT_SPECIALTY_IMAGES: Record<string, string> = {
  'Cardiologie': 'https://i.ibb.co/Ndz2b4WW/doctor-9643124.jpg',
  'Médecine générale': 'https://i.ibb.co/s9jkBLNc/stethoscope-2617701.jpg',
  'Ophtalmologie': 'https://i.ibb.co/DFbtsJq/doctor-9681592-1920.png',
};

export const SpecialtiesScreen: React.FC<SpecialtiesScreenProps> = ({ onSelectSpecialty, onBack }) => {
  const [specialties, setSpecialties] = useState<Specialty[]>([]);

  useEffect(() => {
    const allSpecs = getSpecialties();
    const allDoctors = getDoctors();
    const filtered = allSpecs.filter(spec => 
      allDoctors.some(doc => doc.specialty === spec.name && doc.active)
    );
    setSpecialties(filtered);
  }, []);

  return (
    <div className="flex-1 flex flex-col p-6 animate-in slide-in-from-right-8 duration-500">
      <div className="mb-10 border-b-4 border-blue-600 pb-4">
         <h2 className="text-4xl font-black text-slate-800 uppercase tracking-tighter">Spécialités</h2>
      </div>
      <div className="flex-1 overflow-y-auto pr-2">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 pb-8">
          {specialties.map((spec) => {
            const displayImage = spec.imageBase64 || DEFAULT_SPECIALTY_IMAGES[spec.name];
            
            return (
              <button 
                key={spec.id} 
                onClick={() => onSelectSpecialty(spec.name)} 
                className="group flex flex-col bg-white border-2 border-slate-200 rounded-[2.5rem] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.3)] hover:shadow-[0_35px_70px_-10px_rgba(0,0,0,0.4)] hover:border-blue-700 active:scale-95 transition-all overflow-hidden text-center"
              >
                <div className="h-48 w-full bg-slate-50 relative border-b-2 border-slate-100 shadow-inner">
                  {displayImage ? (
                    <img src={displayImage} alt={spec.name} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-slate-200 font-black text-6xl opacity-50">{spec.name.charAt(0)}</span>
                    </div>
                  )}
                  <div className="absolute inset-0 bg-blue-700/0 group-hover:bg-blue-700/10 transition-colors" />
                </div>
                <div className="p-8">
                  <span className="text-3xl font-black text-slate-700 uppercase tracking-tighter block group-hover:text-blue-800 transition-colors">
                    {spec.name}
                  </span>
                </div>
              </button>
            );
          })}
          {specialties.length === 0 && (
            <div className="col-span-full text-center py-40 text-slate-400">
              <p className="text-4xl font-black uppercase">Indisponible</p>
              <p className="text-2xl font-bold mt-4">Aucun praticien pour le moment.</p>
            </div>
          )}
        </div>
      </div>
      <div className="mt-4 pt-8 border-t-4 border-slate-100">
        <Button type="button" variant="outline" fullWidth onClick={onBack}>Retour</Button>
      </div>
    </div>
  );
};
