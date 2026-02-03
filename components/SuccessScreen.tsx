
import React, { useEffect, useState } from 'react';
import { Button } from './ui/Button';

interface SuccessScreenProps {
  onReset: () => void;
}

export const SuccessScreen: React.FC<SuccessScreenProps> = ({ onReset }) => {
  const [countdown, setCountdown] = useState(10);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          onReset();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [onReset]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-8 animate-in fade-in zoom-in duration-300">
      <div className="mb-10 text-blue-700 font-black text-9xl">✓</div>
      <h2 className="text-6xl font-bold text-slate-800 text-center mb-8 uppercase tracking-tighter">Demande Enregistrée</h2>
      <p className="text-3xl text-slate-600 text-center max-w-5xl mb-20 leading-relaxed">
        Votre demande de rendez-vous a bien été prise en compte. Un secrétaire médical va valider votre dossier.
      </p>
      <div className="w-full max-w-5xl space-y-4">
        <Button onClick={onReset} fullWidth className="!py-10 !text-3xl">Retour à l'accueil ({countdown}s)</Button>
      </div>
    </div>
  );
};
