
import React, { useEffect, useState } from 'react';
import { Button } from './ui/Button';
import { getRules } from '../utils/storage';
import { CenterRule } from '../types';

interface CenterRulesScreenProps {
  onBack: () => void;
}

export const CenterRulesScreen: React.FC<CenterRulesScreenProps> = ({ onBack }) => {
  const [rules, setRules] = useState<CenterRule[]>([]);
  useEffect(() => { setRules(getRules()); }, []);

  return (
    <div className="flex-1 flex flex-col p-6 animate-in slide-in-from-right-8 duration-500">
      <div className="mb-10 border-b-4 border-blue-600 pb-4">
         <h2 className="text-4xl font-black text-slate-800 uppercase tracking-tighter">Consignes du centre</h2>
      </div>
      <div className="flex-1 overflow-y-auto pr-2">
        <div className="bg-blue-50 p-8 rounded-3xl border-2 border-blue-100 mb-10 flex flex-col items-center gap-2">
            <p className="text-blue-800 text-3xl font-black uppercase tracking-widest">Fonctionnement interne</p>
            <p className="text-blue-950 text-xl font-bold">Merci de respecter ces quelques consignes.</p>
        </div>
        {rules.map((rule, index) => (
          <div key={rule.id} className="flex gap-8 p-10 bg-white border-2 border-slate-200 rounded-3xl mb-6 shadow-sm items-center">
            <div className="flex-shrink-0 w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-4xl font-black text-slate-400">{index + 1}</div>
            <div className="flex-1 pt-1">
                <h3 className="text-3xl font-black text-slate-800 mb-2 uppercase tracking-tight">{rule.text}</h3>
                {rule.details && <p className="text-slate-500 text-2xl font-bold leading-relaxed">{rule.details}</p>}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 pt-8 border-t-4 border-slate-100">
        <Button type="button" variant="outline" fullWidth onClick={onBack}>Accueil</Button>
      </div>
    </div>
  );
};
