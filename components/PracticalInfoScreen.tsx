
import React, { useEffect, useState } from 'react';
import { Button } from './ui/Button';
import { getPracticalInfo } from '../utils/storage';
import { PracticalInfo } from '../types';
import { ChevronDown, ChevronUp, Info } from 'lucide-react';

interface PracticalInfoScreenProps {
  onBack: () => void;
}

export const PracticalInfoScreen: React.FC<PracticalInfoScreenProps> = ({ onBack }) => {
  const [infos, setInfos] = useState<PracticalInfo[]>([]);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => { 
    setInfos(getPracticalInfo()); 
  }, []);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="flex-1 flex flex-col p-6 animate-in slide-in-from-right-8 duration-500">
      <div className="mb-10 border-b-8 border-blue-600 pb-4 flex items-baseline justify-between">
         <h2 className="text-5xl font-black text-slate-800 uppercase tracking-tighter">Infos Pratiques</h2>
         <span className="text-blue-700 font-black text-xl uppercase tracking-widest bg-blue-50 px-4 py-1 rounded-lg">
            Aide & Services
         </span>
      </div>

      <div className="flex-1 overflow-y-auto pr-2">
        <div className="grid grid-cols-1 gap-6 pb-12">
          {infos.map((info) => {
            const isExpanded = expandedId === info.id;
            
            return (
              <div 
                key={info.id} 
                className={`
                  flex flex-col bg-white border-4 rounded-[2.5rem] shadow-xl transition-all duration-300 overflow-hidden
                  ${isExpanded ? 'border-blue-600 ring-8 ring-blue-50' : 'border-slate-100 hover:border-blue-200'}
                `}
              >
                {/* Header Toggle */}
                <button 
                  onClick={() => toggleExpand(info.id)} 
                  className="w-full text-left p-10 flex items-center justify-between gap-6 active:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-8">
                    <div className={`
                      w-20 h-20 rounded-2xl flex items-center justify-center transition-colors shadow-inner
                      ${isExpanded ? 'bg-blue-700 text-white' : 'bg-blue-50 text-blue-700'}
                    `}>
                      <Info size={40} />
                    </div>
                    <h3 className={`text-3xl font-black uppercase tracking-tighter transition-colors ${isExpanded ? 'text-blue-800' : 'text-slate-800'}`}>
                      {info.title}
                    </h3>
                  </div>
                  
                  <div className={`
                    w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300
                    ${isExpanded ? 'bg-blue-100 text-blue-800 rotate-0' : 'bg-slate-100 text-slate-400 rotate-0'}
                  `}>
                    {isExpanded ? <ChevronUp size={40} /> : <ChevronDown size={40} />}
                  </div>
                </button>

                {/* Expandable Content */}
                <div className={`
                  transition-all duration-500 ease-in-out
                  ${isExpanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'}
                `}>
                  <div className="px-10 pb-12 pt-4">
                    <div className="h-2 w-full bg-slate-100 rounded-full mb-10" />
                    <div className="bg-slate-50 p-10 rounded-3xl border-2 border-slate-100 shadow-inner">
                      <div 
                        className="text-3xl text-slate-700 leading-relaxed prose prose-blue max-w-none 
                          prose-headings:font-black prose-headings:uppercase prose-headings:tracking-tighter prose-headings:text-slate-800
                          prose-p:mb-6 prose-strong:text-blue-800 prose-ul:space-y-4" 
                        dangerouslySetInnerHTML={{ __html: info.contentHtml }} 
                      />
                    </div>
                    <div className="mt-8 flex justify-center">
                       <button 
                         onClick={() => setExpandedId(null)}
                         className="text-blue-700 font-black uppercase tracking-widest text-xl hover:text-blue-900 p-4"
                       >
                         Masquer les détails
                       </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}

          {infos.length === 0 && (
            <div className="text-center py-40 bg-slate-50 rounded-[3rem] border-4 border-dashed border-slate-200">
               <div className="mb-8 flex justify-center text-slate-200">
                  <Info size={100} />
               </div>
               <p className="text-4xl font-black uppercase text-slate-300">Aucune information disponible</p>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6 pt-8 border-t-4 border-slate-100">
        <Button type="button" variant="outline" fullWidth onClick={onBack} className="!py-8">
          Retour à l'accueil
        </Button>
      </div>
    </div>
  );
};
