
import React, { useState } from 'react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { AppointmentData } from '../types';

interface ConsultationScreenProps {
  onBack: () => void;
}

type SearchState = 'input' | 'found' | 'not-found';

export const ConsultationScreen: React.FC<ConsultationScreenProps> = ({ onBack }) => {
  const [lastName, setLastName] = useState('');
  const [firstName, setFirstName] = useState('');
  const [searchState, setSearchState] = useState<SearchState>('input');
  const [foundAppointment, setFoundAppointment] = useState<AppointmentData | null>(null);
  const [timeMessage, setTimeMessage] = useState<string>('');
  const [isUrgent, setIsUrgent] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!lastName.trim() || !firstName.trim()) return;
    const key = `appt_${lastName.trim().toLowerCase()}_${firstName.trim().toLowerCase()}`;
    const storedData = localStorage.getItem(key);
    if (storedData) {
      const appt: AppointmentData = JSON.parse(storedData);
      setFoundAppointment(appt);
      calculateTimeRemaining(appt.date, appt.time);
      setSearchState('found');
    } else {
      setSearchState('not-found');
    }
  };

  const calculateTimeRemaining = (dateStr: string, timeStr: string) => {
    const now = new Date();
    const apptDate = new Date(`${dateStr}T${timeStr}:00`);
    const diffMs = apptDate.getTime() - now.getTime();
    if (diffMs < 0) { setTimeMessage("Rendez-vous passé."); setIsUrgent(false); return; }
    const diffHrs = Math.floor(diffMs / 3600000);
    const diffMins = Math.floor((diffMs % 3600000) / 60000);
    if (diffHrs === 0 && diffMins < 60) { setTimeMessage(`Dans ${diffMins} min.`); setIsUrgent(true); }
    else { setTimeMessage(`Dans ${diffHrs}h et ${diffMins}min.`); setIsUrgent(false); }
  };

  return (
    <div className="flex-1 flex flex-col p-6 animate-in slide-in-from-right-8 duration-500 w-full max-w-5xl mx-auto">
      <div className="mb-10 border-b-4 border-slate-100 pb-4">
         <h2 className="text-4xl font-black text-slate-800 uppercase tracking-tighter">{searchState === 'input' ? 'Consultation' : 'Résultat'}</h2>
      </div>
      {searchState === 'input' && (
        <form onSubmit={handleSearch} className="flex-1 flex flex-col gap-8">
          <Input label="Nom" value={lastName} onChange={(e) => setLastName(e.target.value)} />
          <Input label="Prénom" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
          <div className="mt-auto pt-10 space-y-6">
            <Button type="submit" fullWidth disabled={!lastName || !firstName}>Rechercher</Button>
            <Button type="button" variant="outline" fullWidth onClick={onBack}>Annuler</Button>
          </div>
        </form>
      )}
      {searchState === 'found' && (
        <div className="flex-1 flex flex-col items-center justify-center gap-12 animate-in fade-in">
           <div className={`text-[12vw] font-black tracking-tighter leading-none ${isUrgent ? 'text-amber-600' : 'text-blue-700'}`}>
             {foundAppointment?.time.replace(':', 'h')}
           </div>
           <h3 className="text-5xl font-bold text-center uppercase">{timeMessage}</h3>
           <Button onClick={onBack} fullWidth className="mt-8">Retour</Button>
        </div>
      )}
      {searchState === 'not-found' && (
        <div className="flex-1 flex flex-col items-center justify-center gap-12 animate-in fade-in">
           <div className="text-8xl text-slate-300 font-black">?</div>
           <h3 className="text-4xl font-black text-slate-800 uppercase">Aucun RDV trouvé</h3>
           <div className="w-full space-y-4">
            <Button onClick={() => setSearchState('input')} fullWidth>Réessayer</Button>
            <Button onClick={onBack} variant="outline" fullWidth>Quitter</Button>
           </div>
        </div>
      )}
    </div>
  );
};
