
import React, { useState } from 'react';
import { Button } from '../ui/Button';
import { verifyPin } from '../../utils/storage';

interface AdminLoginProps {
  onLoginSuccess: () => void;
  onCancel: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLoginSuccess, onCancel }) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handleNumClick = (num: string) => {
    if (pin.length < 4) { setPin(prev => prev + num); setError(false); }
  };

  const handleDelete = () => { setPin(prev => prev.slice(0, -1)); setError(false); };

  const handleSubmit = () => {
    if (verifyPin(pin)) { onLoginSuccess(); } 
    else { setError(true); setPin(''); }
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 gap-12 animate-in fade-in slide-in-from-bottom-4 duration-300">
      <div className="flex flex-col items-center gap-6 mb-4">
        <div className="text-7xl font-black text-slate-300 uppercase tracking-[0.5em] mb-4">Admin</div>
        <h2 className="text-5xl font-black text-slate-800 uppercase tracking-tighter">Accès Réservé</h2>
        <p className="text-2xl text-slate-500 font-bold uppercase tracking-widest">Saisir PIN</p>
      </div>
      <div className="flex gap-6 my-6">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className={`w-28 h-32 rounded-3xl border-4 flex items-center justify-center text-7xl font-black transition-all ${error ? 'border-red-400 bg-red-50 text-red-600' : 'border-slate-200 bg-white text-slate-800'} ${pin[i] ? 'border-blue-600 shadow-xl ring-8 ring-blue-50' : ''}`}>
            {pin[i] ? '•' : ''}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-3 gap-6 w-full max-w-2xl">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
          <button key={num} onClick={() => handleNumClick(num.toString())} className="h-36 rounded-3xl bg-white shadow-lg border-4 border-slate-100 text-6xl font-black text-slate-700 active:scale-95 transition-all">{num}</button>
        ))}
        <button onClick={onCancel} className="h-36 rounded-3xl bg-slate-100 border-4 border-slate-200 text-3xl font-black text-slate-500 uppercase active:scale-95 transition-all">Retour</button>
        <button onClick={() => handleNumClick('0')} className="h-36 rounded-3xl bg-white shadow-lg border-4 border-slate-100 text-6xl font-black text-slate-700 active:scale-95 transition-all">0</button>
        <button onClick={handleDelete} className="h-36 rounded-3xl bg-slate-100 border-4 border-slate-200 text-3xl font-black text-slate-500 uppercase active:scale-95 transition-all">Effacer</button>
      </div>
      <div className="w-full max-w-2xl mt-10">
        <Button onClick={handleSubmit} fullWidth className="!py-12 !text-4xl">Valider</Button>
      </div>
    </div>
  );
};
