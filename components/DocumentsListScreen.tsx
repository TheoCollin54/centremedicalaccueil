
import React, { useEffect, useState } from 'react';
import { Button } from './ui/Button';
import { getDocuments } from '../utils/storage';
import { MedicalDocument } from '../types';

interface DocumentsListScreenProps {
  onBack: () => void;
}

export const DocumentsListScreen: React.FC<DocumentsListScreenProps> = ({ onBack }) => {
  const [documents, setDocuments] = useState<MedicalDocument[]>([]);
  const [selectedDoc, setSelectedDoc] = useState<MedicalDocument | null>(null);

  useEffect(() => { setDocuments(getDocuments()); }, []);

  if (selectedDoc) {
    return (
      <div className="flex-1 flex flex-col p-6 animate-in slide-in-from-right-8 duration-500 h-full">
        <div className="flex-1 flex flex-col overflow-hidden bg-white rounded-3xl shadow-xl border-4 border-blue-600">
           <div className="bg-blue-50 p-10 border-b-4 border-blue-100 shrink-0">
             <h2 className="text-4xl font-black text-slate-800 uppercase tracking-tighter">{selectedDoc.title}</h2>
           </div>
           <div className="flex-1 overflow-y-auto p-10 bg-slate-50">
                <div className="bg-white p-12 rounded-2xl border-2 border-slate-200 h-full overflow-y-auto">
                    <div className="text-3xl text-slate-700 leading-relaxed prose prose-blue max-w-none font-normal" dangerouslySetInnerHTML={{ __html: selectedDoc.contentHtml }} />
                </div>
           </div>
        </div>
        <div className="mt-8 pt-8 border-t-4 border-slate-100 shrink-0">
          <Button type="button" variant="outline" fullWidth onClick={() => setSelectedDoc(null)}>Précédent</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col p-6 animate-in slide-in-from-right-8 duration-500">
      <div className="mb-10 border-b-4 border-blue-600 pb-4">
         <h2 className="text-4xl font-black text-slate-800 uppercase tracking-tighter">Informations</h2>
      </div>
      <div className="flex-1 overflow-y-auto pr-2">
        <div className="grid grid-cols-1 gap-6 pb-8">
          {documents.map((doc) => (
            <button key={doc.id} onClick={() => setSelectedDoc(doc)} className="group text-center p-10 bg-white border-2 border-slate-200 rounded-3xl shadow-sm hover:border-blue-600 active:bg-blue-50 transition-all flex flex-col gap-2">
                <h3 className="text-3xl font-black text-slate-800 uppercase tracking-tighter">{doc.title}</h3>
                {doc.description && <p className="text-slate-500 text-2xl font-bold italic">{doc.description}</p>}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-4 pt-8 border-t-4 border-slate-100">
        <Button type="button" variant="outline" fullWidth onClick={onBack}>Accueil</Button>
      </div>
    </div>
  );
};
