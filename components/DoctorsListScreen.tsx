
import React, { useEffect, useState } from 'react';
import { Button } from './ui/Button';
import { getDoctorsBySpecialty } from '../utils/storage';
import { Doctor } from '../types';

interface DoctorsListScreenProps {
  specialty: string;
  onBackToSpecialties: () => void;
  onBackHome: () => void;
}

export const DoctorsListScreen: React.FC<DoctorsListScreenProps> = ({ specialty, onBackToSpecialties, onBackHome }) => {
  const [filteredDoctors, setFilteredDoctors] = useState<Doctor[]>([]);
  useEffect(() => { setFilteredDoctors(getDoctorsBySpecialty(specialty)); }, [specialty]);

  return (
    <div className="flex-1 flex flex-col p-6 animate-in slide-in-from-right-8 duration-500">
      <div className="mb-10 border-b-4 border-blue-600 pb-4">
         <h2 className="text-4xl font-black text-slate-800 uppercase tracking-tighter">{specialty}</h2>
      </div>
      <div className="flex-1 overflow-y-auto pr-2">
        {filteredDoctors.map((doc) => (
            <div key={doc.id} className="flex gap-8 p-10 bg-white border-2 border-slate-200 rounded-3xl mb-6 shadow-[0_10px_30px_-5px_rgba(0,0,0,0.1)] items-center">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-blue-100 shrink-0 bg-slate-50 flex items-center justify-center shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)]">
                    {doc.photoBase64 ? (
                        <img src={doc.photoBase64} alt={doc.lastName} className="w-full h-full object-cover" />
                    ) : (
                        <div className="text-slate-300 font-black text-xs uppercase text-center">Photo</div>
                    )}
                </div>
                <div className="flex-1">
                    <h3 className="text-4xl font-black text-slate-800 uppercase tracking-tighter">Dr. {doc.lastName} {doc.firstName}</h3>
                    <p className="text-blue-700 text-2xl font-bold uppercase tracking-widest">{doc.specialty}</p>
                </div>
            </div>
        ))}
      </div>
      <div className="mt-4 pt-8 border-t-4 border-slate-100 space-y-4">
        <Button type="button" variant="secondary" fullWidth onClick={onBackToSpecialties}>Précédent</Button>
        <Button type="button" variant="outline" fullWidth onClick={onBackHome}>Accueil</Button>
      </div>
    </div>
  );
};
