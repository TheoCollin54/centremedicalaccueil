
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Trash2, Edit3, AlertTriangle, Camera, MapPin, Grid, Info, RefreshCw } from 'lucide-react';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Select } from '../ui/Select';
import { RichTextEditor } from '../ui/RichTextEditor';
import { CalendarPicker } from '../ui/CalendarPicker';
import { Doctor, Specialty, MedicalDocument, PracticalInfo, CenterRule, CenterMap, WeeklySchedule, DaySchedule, ExceptionalSchedule } from '../../types';
import * as storage from '../../utils/storage';

interface AdminDashboardProps {
  onLogout: () => void;
}

type AdminTab = 'specialties' | 'doctors' | 'documents' | 'practical-info' | 'rules' | 'map' | 'schedules' | 'exceptions' | 'tiles' | 'settings';

interface DeleteConfirmState {
  id: string;
  type: AdminTab;
  name: string;
}

const DAYS_OF_WEEK = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

const TILE_CONFIG = [
  { key: 'appointment', label: 'Rendez-vous (Principal)' },
  { key: 'schedules', label: 'Horaires' },
  { key: 'specialties', label: 'Spécialités' },
  { key: 'practicalInfo', label: 'Infos Pratiques' },
  { key: 'map', label: 'Plan du centre' },
  { key: 'documents', label: 'Documents' },
  { key: 'rules', label: 'Consignes' }
];

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onLogout }) => {
  const [activeTab, setActiveTab] = useState<AdminTab>('specialties');
  const [specialties, setSpecialties] = useState<Specialty[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [documents, setDocuments] = useState<MedicalDocument[]>([]);
  const [practicalInfos, setPracticalInfos] = useState<PracticalInfo[]>([]);
  const [rules, setRules] = useState<CenterRule[]>([]);
  const [centerMap, setCenterMap] = useState<CenterMap | null>(null);
  const [weeklySchedule, setWeeklySchedule] = useState<WeeklySchedule>([]);
  const [exceptionalSchedules, setExceptionalSchedules] = useState<ExceptionalSchedule[]>([]);
  const [centerEmail, setCenterEmail] = useState('');
  const [tileImages, setTileImages] = useState<Record<string, string>>({});
  
  const [deleteConfirm, setDeleteConfirm] = useState<DeleteConfirmState | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [newDoc, setNewDoc] = useState<{firstName: string, lastName: string, specialty: string, email: string, active: boolean, photoBase64: string}>({ 
    firstName: '', lastName: '', specialty: '', email: '', active: true, photoBase64: '' 
  });
  const [newSpecName, setNewSpecName] = useState('');
  const [newSpecImage, setNewSpecImage] = useState('');
  const [newDocument, setNewDocument] = useState({ title: '', description: '', contentHtml: '' });
  const [newPracticalInfo, setNewPracticalInfo] = useState({ title: '', contentHtml: '' });
  const [newRule, setNewRule] = useState({ text: '', details: '' });
  const [newException, setNewException] = useState<Omit<ExceptionalSchedule, 'id'>>({
    date: '', isOpen: false, openTime: '08:00', closeTime: '19:00', hasPause: false, pauseStart: '12:00', pauseEnd: '14:00', reason: '', isRecurringYearly: false
  });

  const [newPin, setNewPin] = useState('');
  const [pinMessage, setPinMessage] = useState('');
  const [pinError, setPinError] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const doctorPhotoInputRef = useRef<HTMLInputElement>(null);
  const specImageInputRef = useRef<HTMLInputElement>(null);
  const tileImageInputRef = useRef<HTMLInputElement>(null);
  const [currentTileKey, setCurrentTileKey] = useState<string | null>(null);

  const toMin = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    return h * 60 + m;
  };

  const timeOptions = useMemo(() => {
    const slots = [];
    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m += 30) {
        slots.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
      }
    }
    return slots;
  }, []);

  useEffect(() => {
    refreshData();
    setEditingId(null);
    resetForms();
  }, [activeTab]);

  const refreshData = () => {
    setSpecialties([...storage.getSpecialties()]);
    setDoctors([...storage.getDoctors()]);
    setDocuments([...storage.getDocuments()]);
    setPracticalInfos([...storage.getPracticalInfo()]);
    setRules([...storage.getRules()]);
    setCenterMap(storage.getCenterMap());
    setWeeklySchedule([...storage.getWeeklySchedule()]);
    setExceptionalSchedules([...storage.getExceptionalSchedules()]);
    setCenterEmail(storage.getCenterEmail());
    setTileImages(storage.getTileImages());
  };

  const resetForms = () => {
    setNewDoc({ firstName: '', lastName: '', specialty: '', email: '', active: true, photoBase64: '' });
    setNewSpecName('');
    setNewSpecImage('');
    setNewDocument({ title: '', description: '', contentHtml: '' });
    setNewPracticalInfo({ title: '', contentHtml: '' });
    setNewRule({ text: '', details: '' });
    setNewException({ date: '', isOpen: false, openTime: '08:00', closeTime: '19:00', hasPause: false, pauseStart: '12:00', pauseEnd: '14:00', reason: '', isRecurringYearly: false });
    setNewPin('');
    setPinError(false);
  };

  const validateTimes = (open: string, close: string, hasPause: boolean, pStart: string, pEnd: string): boolean => {
    const o = toMin(open);
    const c = toMin(close);
    if (o >= c) {
      alert("L'heure d'ouverture doit être avant l'heure de fermeture.");
      return false;
    }
    if (hasPause) {
      const ps = toMin(pStart);
      const pe = toMin(pEnd);
      if (ps < o) { alert("Le début de la pause ne peut pas être avant l'ouverture."); return false; }
      if (pe < ps) { alert("La fin de la pause ne peut pas être avant le début de la pause."); return false; }
      if (pe > c) { alert("La fin de la pause ne peut après la fermeture."); return false; }
    }
    return true;
  };

  const handleSpecialtySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSpecName.trim()) return;
    if (editingId) {
      storage.updateSpecialty(editingId, newSpecName.trim(), newSpecImage);
    } else {
      storage.addSpecialty(newSpecName.trim(), newSpecImage);
    }
    setNewSpecName('');
    setNewSpecImage('');
    setEditingId(null);
    refreshData();
  };

  const handleSpecImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => { setNewSpecImage(reader.result as string); };
      reader.readAsDataURL(file);
    }
  };

  const handleTileImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && currentTileKey) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        storage.saveTileImage(currentTileKey, base64);
        refreshData();
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDoctorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newDoc.firstName && newDoc.lastName && newDoc.specialty) {
      if (editingId) { storage.updateDoctor(editingId, newDoc); } 
      else { storage.addDoctor(newDoc); }
      resetForms();
      setEditingId(null);
      refreshData();
    }
  };

  const handleDoctorPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setNewDoc(prev => ({ ...prev, photoBase64: base64 }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDocumentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newDocument.title && newDocument.contentHtml) {
      if (editingId) { storage.updateDocument(editingId, newDocument); } 
      else { storage.addDocument({ ...newDocument, type: 'text' }); }
      resetForms();
      setEditingId(null);
      refreshData();
    }
  };

  const handlePracticalInfoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPracticalInfo.title && newPracticalInfo.contentHtml) {
      if (editingId) { storage.updatePracticalInfo(editingId, newPracticalInfo); } 
      else { storage.addPracticalInfo(newPracticalInfo); }
      resetForms();
      setEditingId(null);
      refreshData();
    }
  };

  const handleRuleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newRule.text) {
      if (editingId) { storage.updateRule(editingId, newRule); } 
      else { storage.addRule(newRule); }
      resetForms();
      setEditingId(null);
      refreshData();
    }
  };

  const handleExceptionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (newException.date && newException.reason) {
      if (newException.isOpen) {
        if (!validateTimes(newException.openTime, newException.closeTime, newException.hasPause, newException.pauseStart, newException.pauseEnd)) {
          return;
        }
      }
      if (editingId) { storage.updateExceptionalSchedule(editingId, newException); } 
      else { storage.addExceptionalSchedule(newException); }
      setEditingId(null);
      resetForms();
      refreshData();
    }
  };

  const handleScheduleUpdate = (dayIndex: number, updates: Partial<DaySchedule>) => {
    const newSchedule = [...weeklySchedule];
    const target = { ...newSchedule[dayIndex], ...updates };
    if (target.isOpen) {
      if (!validateTimes(target.openTime, target.closeTime, target.hasPause, target.pauseStart, target.pauseEnd)) return;
    }
    newSchedule[dayIndex] = target;
    setWeeklySchedule(newSchedule);
    storage.saveWeeklySchedule(newSchedule);
  };

  const requestDelete = (type: AdminTab, id: string, name: string) => {
    setDeleteConfirm({ id, type, name });
  };

  const confirmDelete = () => {
    if (!deleteConfirm) return;
    const { id, type } = deleteConfirm;
    switch (type) {
      case 'specialties': storage.deleteSpecialty(id); break;
      case 'doctors': storage.deleteDoctor(id); break;
      case 'documents': storage.deleteDocument(id); break;
      case 'practical-info': storage.deletePracticalInfo(id); break;
      case 'rules': storage.deleteRule(id); break;
      case 'exceptions': storage.deleteExceptionalSchedule(id); break;
      case 'map': storage.deleteCenterMap(); break;
    }
    setDeleteConfirm(null);
    refreshData();
  };

  const handleMapUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        const newMap = { imageBase64: base64, marker: { x: 50, y: 50 } };
        storage.saveCenterMap(newMap);
        setCenterMap(newMap);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!centerMap) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    const updatedMap = { ...centerMap, marker: { x, y } };
    storage.saveCenterMap(updatedMap);
    setCenterMap(updatedMap);
  };

  const handleNumClick = (num: string) => {
    if (newPin.length < 4) {
      setNewPin(prev => prev + num);
    }
  };

  const handleSavePin = () => {
    if (newPin.length === 4) {
      storage.setPin(newPin);
      setPinMessage('PIN à jour');
      setNewPin('');
      setTimeout(() => setPinMessage(''), 3000);
    }
  };

  const TimeSelect = ({ value, onChange, label, options }: { value: string, onChange: (val: string) => void, label: string, options: string[] }) => (
    <div className="space-y-2">
      <label className="text-slate-600 font-black uppercase text-sm">{label}</label>
      <select 
        value={value} 
        onChange={(e) => onChange(e.target.value)}
        className="w-full p-4 text-xl font-black rounded-xl border-4 border-slate-100 bg-slate-50 outline-none appearance-none"
      >
        {options.map(opt => (
          <option key={opt} value={opt}>{opt.replace(':', 'h')}</option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="flex-1 flex flex-col min-h-full bg-slate-50 relative">
      {deleteConfirm && (
        <div className="fixed inset-0 z-[200] bg-slate-900/90 backdrop-blur-md flex items-center justify-center p-8 animate-in fade-in duration-200">
          <div className="absolute inset-0" onClick={() => setDeleteConfirm(null)} />
          <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full p-12 flex flex-col items-center gap-8 relative z-10">
             <div className="w-24 h-24 rounded-full bg-red-100 flex items-center justify-center text-red-600"><AlertTriangle size={64} /></div>
             <div className="center">
                <h3 className="text-4xl font-black text-slate-800 mb-4 uppercase tracking-tighter">Confirmation</h3>
                <p className="text-2xl text-slate-500 font-bold uppercase">Supprimer "{deleteConfirm.name}" ?</p>
             </div>
             <div className="grid grid-cols-2 gap-6 w-full mt-4">
                <Button variant="outline" onClick={() => setDeleteConfirm(null)} className="!py-6 !text-2xl uppercase font-black">Non</Button>
                <Button onClick={confirmDelete} className="bg-red-600 hover:bg-red-700 !py-6 !text-2xl uppercase font-black">Oui, supprimer</Button>
             </div>
          </div>
        </div>
      )}

      <div className="sticky top-0 z-20 w-full bg-slate-50">
          <div className="bg-slate-900 text-white p-6 flex justify-between items-center shadow-xl">
            <h2 className="text-2xl font-black uppercase tracking-[0.2em]">Administration</h2>
            <button onClick={onLogout} className="px-8 py-3 bg-red-600 hover:bg-red-700 rounded-xl transition-all text-xl font-black uppercase tracking-widest">Quitter</button>
          </div>
          <div className="flex border-b-4 border-slate-200 bg-white shadow-sm overflow-x-auto no-scrollbar">
            {[
              { id: 'specialties', label: 'Spécialités' },
              { id: 'doctors', label: 'Praticiens' },
              { id: 'documents', label: 'Documents' },
              { id: 'practical-info', label: 'Infos Pratiques' },
              { id: 'rules', label: 'Consignes' },
              { id: 'map', label: 'Plan du centre' },
              { id: 'schedules', label: 'Horaires' },
              { id: 'exceptions', label: 'Exceptions' },
              { id: 'tiles', label: 'Tuiles Menu' },
              { id: 'settings', label: 'Réglages' }
            ].map((tab) => (
              <button key={tab.id} onClick={() => setActiveTab(tab.id as AdminTab)} className={`shrink-0 py-6 px-10 font-black uppercase text-lg tracking-widest transition-all ${activeTab === tab.id ? 'text-blue-700 border-b-8 border-blue-700 bg-blue-50' : 'text-slate-400 hover:bg-slate-50'}`}>
                {tab.label}
              </button>
            ))}
          </div>
      </div>

      <div className="flex-1 p-10 max-w-7xl mx-auto w-full">
        {activeTab === 'tiles' && (
          <div className="space-y-10 animate-in slide-in-from-right-4">
            <div className="bg-white p-10 rounded-3xl shadow-sm border-4 border-slate-100">
              <div className="flex items-center gap-4 mb-8">
                <Grid size={36} className="text-blue-700" />
                <h3 className="text-3xl font-black uppercase tracking-tighter text-slate-800">Images des tuiles du menu</h3>
              </div>
              <p className="text-xl text-slate-500 font-bold mb-10 uppercase">Personnalisez les visuels qui apparaissent sur la page d'accueil de la borne.</p>
              
              <input type="file" ref={tileImageInputRef} className="hidden" accept="image/*" onChange={handleTileImageUpload} />
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {TILE_CONFIG.map((tile) => (
                  <div key={tile.key} className="bg-slate-50 rounded-3xl p-6 border-2 border-slate-100 flex flex-col gap-6 items-center">
                    <span className="text-xl font-black text-slate-700 uppercase">{tile.label}</span>
                    <div 
                      onClick={() => { setCurrentTileKey(tile.key); tileImageInputRef.current?.click(); }}
                      className="w-full h-48 rounded-2xl bg-white border-4 border-dashed border-slate-200 flex items-center justify-center overflow-hidden cursor-pointer hover:border-blue-400 transition-colors group shadow-[0_20px_40px_-10px_rgba(0,0,0,0.3)]"
                    >
                      {tileImages[tile.key] ? (
                        <img src={tileImages[tile.key]} alt={tile.label} className="w-full h-full object-cover" />
                      ) : (
                        <div className="flex flex-col items-center gap-3">
                          <Camera size={40} className="text-slate-300" />
                          <span className="text-xs font-black text-slate-400 uppercase tracking-widest">Importer</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'practical-info' && (
          <div className="space-y-10 animate-in slide-in-from-right-4">
            <div className="bg-white p-10 rounded-3xl shadow-sm border-4 border-slate-100">
               <div className="flex items-center gap-4 mb-8">
                  <Info size={36} className="text-blue-700" />
                  <h3 className="text-3xl font-black uppercase tracking-tighter text-slate-800">{editingId ? 'Modifier' : 'Ajouter'} Info Pratique</h3>
               </div>
               <form onSubmit={handlePracticalInfoSubmit} className="space-y-8">
                 <Input label="Titre" value={newPracticalInfo.title} onChange={(e) => setNewPracticalInfo({...newPracticalInfo, title: e.target.value})} />
                 <RichTextEditor label="Contenu" value={newPracticalInfo.contentHtml} onChange={(html) => setNewPracticalInfo({...newPracticalInfo, contentHtml: html})} />
                 <div className="flex gap-6">
                    <Button type="submit" fullWidth className="!py-8 !text-2xl uppercase font-black">{editingId ? 'Mettre à jour' : 'Enregistrer'}</Button>
                    {editingId && <Button type="button" variant="outline" onClick={() => { setEditingId(null); resetForms(); }}>Annuler</Button>}
                 </div>
               </form>
            </div>
            <div className="space-y-6">
              {practicalInfos.map(info => (
                <div key={info.id} className="p-8 bg-white rounded-3xl border-2 border-slate-100 flex justify-between items-center shadow-sm">
                   <div>
                      <h4 className="text-3xl font-black uppercase tracking-tighter">{info.title}</h4>
                      <p className="text-xl text-slate-400 font-bold truncate max-w-2xl">Visualisation du contenu riche...</p>
                   </div>
                   <div className="flex gap-6">
                      <button onClick={() => { setEditingId(info.id); setNewPracticalInfo({ ...info }); window.scrollTo({top:0, behavior:'smooth'}); }} className="text-blue-600 p-2"><Edit3 size={40} /></button>
                      <button onClick={() => requestDelete('practical-info', info.id, info.title)} className="text-red-400 p-2"><Trash2 size={40} /></button>
                   </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'specialties' && (
          <div className="space-y-10 animate-in slide-in-from-right-4">
            <div className="bg-white p-10 rounded-3xl shadow-sm border-4 border-slate-100">
               <h3 className="text-3xl font-black mb-8 uppercase tracking-tighter">{editingId ? 'Modifier' : 'Ajouter'} Spécialité</h3>
               <form onSubmit={handleSpecialtySubmit} className="space-y-8">
                 <div className="flex flex-col md:flex-row gap-8 items-start">
                    <div className="flex flex-col items-center gap-4">
                        <div 
                          onClick={() => specImageInputRef.current?.click()}
                          className="w-40 h-40 rounded-3xl bg-slate-100 border-4 border-dashed border-slate-300 flex items-center justify-center overflow-hidden cursor-pointer hover:border-blue-700 transition-colors shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)]"
                        >
                           {newSpecImage ? (
                             <img src={newSpecImage} alt="Preview" className="w-full h-full object-cover" />
                           ) : (
                             <Camera size={40} className="text-slate-400" />
                           )}
                        </div>
                        <input type="file" ref={specImageInputRef} className="hidden" accept="image/*" onChange={handleSpecImageUpload} />
                        <span className="text-sm font-black text-slate-500 uppercase">Image</span>
                    </div>
                    <Input label="Nom" value={newSpecName} onChange={(e) => setNewSpecName(e.target.value)} className="flex-1 w-full" />
                 </div>
                 <div className="flex gap-4">
                    <Button type="submit" className="flex-1">{editingId ? 'Sauver' : 'Ajouter'}</Button>
                    {editingId && <Button type="button" variant="outline" onClick={() => { setEditingId(null); resetForms(); }}>Annuler</Button>}
                 </div>
               </form>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {specialties.map(s => (
                <div key={s.id} className="p-8 bg-white rounded-2xl border-2 border-slate-100 flex justify-between items-center shadow-sm overflow-hidden min-h-[140px]">
                  <div className="flex items-center gap-6 flex-1 mr-4">
                    <div className="w-16 h-16 rounded-xl bg-slate-50 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center shadow-lg">
                      {s.imageBase64 ? <img src={s.imageBase64} className="w-full h-full object-cover" /> : <div className="text-[10px] font-black text-slate-300 text-center">NO IMG</div>}
                    </div>
                    <span className="text-2xl font-black uppercase tracking-tight truncate" title={s.name}>{s.name}</span>
                  </div>
                  <div className="flex gap-4 shrink-0">
                    <button onClick={() => { setEditingId(s.id); setNewSpecName(s.name); setNewSpecImage(s.imageBase64 || ''); window.scrollTo({top:0, behavior:'smooth'}); }} className="text-blue-600 hover:scale-110 p-2 transition-transform"><Edit3 size={36}/></button>
                    <button onClick={() => requestDelete('specialties', s.id, s.name)} className="text-red-400 hover:scale-110 p-2 transition-transform"><Trash2 size={36}/></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'doctors' && (
          <div className="space-y-10 animate-in slide-in-from-right-4">
             <div className="bg-white p-10 rounded-3xl shadow-sm border-4 border-slate-100">
               <h3 className="text-3xl font-black mb-8 uppercase tracking-tighter">{editingId ? 'Modifier' : 'Nouveau'} Praticien</h3>
               <form onSubmit={handleDoctorSubmit} className="space-y-8">
                 <div className="flex flex-col md:flex-row gap-8 items-start">
                    <div className="flex flex-col items-center gap-4">
                        <div 
                          onClick={() => doctorPhotoInputRef.current?.click()}
                          className="w-48 h-48 rounded-full bg-slate-100 border-4 border-dashed border-slate-300 flex items-center justify-center overflow-hidden cursor-pointer hover:border-blue-700 transition-colors shadow-[0_25px_50px_-12px_rgba(0,0,0,0.5)]"
                        >
                           {newDoc.photoBase64 ? (
                             <img src={newDoc.photoBase64} alt="Preview" className="w-full h-full object-cover" />
                           ) : (
                             <Camera size={48} className="text-slate-400" />
                           )}
                        </div>
                        <input type="file" ref={doctorPhotoInputRef} className="hidden" accept="image/*" onChange={handleDoctorPhotoUpload} />
                        <span className="text-sm font-black text-slate-500 uppercase">Photo</span>
                    </div>
                    <div className="flex-1 w-full space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <Input label="Nom" value={newDoc.lastName} onChange={(e) => setNewDoc({...newDoc, lastName: e.target.value})} />
                            <Input label="Prénom" value={newDoc.firstName} onChange={(e) => setNewDoc({...newDoc, firstName: e.target.value})} />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            <Input label="Email" value={newDoc.email} onChange={(e) => setNewDoc({...newDoc, email: e.target.value})} />
                            <Select label="Spécialité" options={specialties.map(s => s.name)} value={newDoc.specialty} onChange={(e) => setNewDoc({...newDoc, specialty: e.target.value})} />
                        </div>
                    </div>
                 </div>
                 <div className="flex gap-6">
                    <Button type="submit" fullWidth className="!py-8 !text-2xl uppercase font-black">{editingId ? 'Enregistrer' : 'Créer'}</Button>
                    {editingId && <Button type="button" variant="outline" onClick={() => { setEditingId(null); resetForms(); }}>Annuler</Button>}
                 </div>
               </form>
            </div>
            <div className="space-y-6">
              {doctors.map(doc => (
                <div key={doc.id} className="bg-white rounded-3xl border-2 p-8 flex items-center justify-between shadow-sm">
                  <div className="flex items-center gap-8">
                    <div className="w-20 h-20 rounded-full bg-slate-100 overflow-hidden border-2 border-slate-200 shrink-0 shadow-lg">
                        {doc.photoBase64 ? (
                          <img src={doc.photoBase64} alt={doc.lastName} className="w-full h-full object-cover" />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-300 font-black text-xs uppercase text-center">Photo</div>
                        )}
                    </div>
                    <div>
                      <h4 className="text-3xl font-black uppercase tracking-tighter">Dr. {doc.lastName} {doc.firstName}</h4>
                      <div className="flex flex-col gap-1">
                        <p className="text-xl text-blue-700 font-bold uppercase tracking-widest">{doc.specialty}</p>
                        <p className="text-lg text-slate-400 font-medium tracking-tight lowercase">{doc.email}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-6">
                    <button onClick={() => { setEditingId(doc.id); setNewDoc({ ...doc, photoBase64: doc.photoBase64 || '' }); window.scrollTo({top:0, behavior:'smooth'}); }} className="text-blue-600 p-2"><Edit3 size={40}/></button>
                    <button onClick={() => requestDelete('doctors', doc.id, `Dr. ${doc.lastName}`)} className="text-red-400 p-2"><Trash2 size={40} /></button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'documents' && (
          <div className="space-y-10 animate-in slide-in-from-right-4">
            <div className="bg-white p-10 rounded-3xl shadow-sm border-4 border-slate-100">
               <h3 className="text-3xl font-black mb-8 uppercase tracking-tighter">{editingId ? 'Modifier' : 'Ajouter'} Information</h3>
               <form onSubmit={handleDocumentSubmit} className="space-y-8">
                 <Input label="Titre" value={newDocument.title} onChange={(e) => setNewDocument({...newDocument, title: e.target.value})} />
                 <Input label="Description" value={newDocument.description} onChange={(e) => setNewDocument({...newDocument, description: e.target.value})} />
                 <RichTextEditor label="Contenu" value={newDocument.contentHtml} onChange={(html) => setNewDocument({...newDocument, contentHtml: html})} />
                 <div className="flex gap-6">
                    <Button type="submit" fullWidth className="!py-8 !text-2xl uppercase font-black">{editingId ? 'Mettre à jour' : 'Publier'}</Button>
                    {editingId && <Button type="button" variant="outline" onClick={() => { setEditingId(null); resetForms(); }}>Annuler</Button>}
                 </div>
               </form>
            </div>
            <div className="space-y-6">
              {documents.map(doc => (
                <div key={doc.id} className="p-8 bg-white rounded-3xl border-2 border-slate-100 flex justify-between items-center shadow-sm">
                   <div>
                      <h4 className="text-3xl font-black uppercase tracking-tighter">{doc.title}</h4>
                      <p className="text-xl text-slate-400 font-bold">{doc.description}</p>
                   </div>
                   <div className="flex gap-6">
                      <button onClick={() => { setEditingId(doc.id); setNewDocument({ title: doc.title, description: doc.description || '', contentHtml: doc.contentHtml }); window.scrollTo({top:0, behavior:'smooth'}); }} className="text-blue-600 p-2"><Edit3 size={40} /></button>
                      <button onClick={() => requestDelete('documents', doc.id, doc.title)} className="text-red-400 p-2"><Trash2 size={40} /></button>
                   </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'rules' && (
          <div className="space-y-10 animate-in slide-in-from-right-4">
            <div className="bg-white p-10 rounded-3xl shadow-sm border-4 border-slate-100">
               <h3 className="text-3xl font-black mb-8 uppercase tracking-tighter">{editingId ? 'Modifier' : 'Ajouter'} Consigne</h3>
               <form onSubmit={handleRuleSubmit} className="space-y-8">
                 <Input label="Consigne" value={newRule.text} onChange={(e) => setNewRule({...newRule, text: e.target.value})} />
                 <Input multiline label="Détails" value={newRule.details} onChange={(e) => setNewRule({...newRule, details: e.target.value})} />
                 <div className="flex gap-6">
                    <Button type="submit" fullWidth className="!py-8 !text-2xl uppercase font-black">{editingId ? 'Enregistrer' : 'Créer'}</Button>
                    {editingId && <Button type="button" variant="outline" onClick={() => { setEditingId(null); resetForms(); }}>Annuler</Button>}
                 </div>
               </form>
            </div>
            <div className="space-y-6">
              {rules.map((rule, idx) => (
                <div key={rule.id} className="p-8 bg-white rounded-3xl border-2 border-slate-100 flex justify-between items-center shadow-sm">
                   <div className="flex items-center gap-10">
                      <div className="text-5xl font-black text-slate-200">{idx + 1}</div>
                      <div>
                         <h4 className="text-3xl font-black uppercase tracking-tighter">{rule.text}</h4>
                         <p className="text-xl text-slate-400 font-bold">{rule.details}</p>
                      </div>
                   </div>
                   <div className="flex gap-6">
                      <button onClick={() => { setEditingId(rule.id); setNewRule({ text: rule.text, details: rule.details || '' }); window.scrollTo({top:0, behavior:'smooth'}); }} className="text-blue-600 p-2"><Edit3 size={40} /></button>
                      <button onClick={() => requestDelete('rules', rule.id, rule.text)} className="text-red-400 p-2"><Trash2 size={40} /></button>
                   </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'exceptions' && (
          <div className="space-y-10 animate-in slide-in-from-right-4">
            <div className="bg-white p-10 rounded-3xl shadow-sm border-4 border-slate-100">
               <h3 className="text-3xl font-black mb-8 uppercase tracking-tighter">{editingId ? 'Modifier' : 'Ajouter'} Exception</h3>
               <form onSubmit={handleExceptionSubmit} className="space-y-8">
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <CalendarPicker label="Date" value={newException.date} onChange={(date) => setNewException(prev => ({...prev, date}))} />
                    <Input label="Motif" value={newException.reason} onChange={(e) => setNewException(prev => ({...prev, reason: e.target.value}))} />
                 </div>
                 
                 <div className="flex flex-col gap-4 p-6 bg-blue-50/50 rounded-2xl border-2 border-blue-100/50">
                    <div className="flex items-center gap-6">
                       <button 
                          type="button" 
                          onClick={() => setNewException(p => ({...p, isRecurringYearly: !p.isRecurringYearly}))}
                          className={`w-20 h-16 rounded-2xl flex items-center justify-center font-black text-xl transition-all ${newException.isRecurringYearly ? 'bg-blue-700 text-white shadow-lg' : 'bg-slate-200 text-slate-400 border-2 border-slate-300'}`}
                       >
                          {newException.isRecurringYearly ? 'OUI' : 'NON'}
                       </button>
                       <div className="flex-1">
                          <span className="text-xl font-black uppercase text-slate-700 block">Répéter chaque année</span>
                          <span className="text-sm font-bold text-slate-400 uppercase">Utile pour les jours fériés fixes (ex: 1er Mai)</span>
                       </div>
                    </div>
                 </div>

                 <div className="flex gap-4">
                    <Button type="button" onClick={() => setNewException(p => ({...p, isOpen: true}))} className={`flex-1 ${newException.isOpen ? '' : 'opacity-40'}`}>Ouvert</Button>
                    <Button type="button" onClick={() => setNewException(p => ({...p, isOpen: false}))} variant="outline" className={`flex-1 border-red-500 text-red-600 ${!newException.isOpen ? 'bg-red-50' : 'opacity-40'}`}>Fermé</Button>
                 </div>
                 
                 {newException.isOpen && (
                   <div className="space-y-8 p-6 bg-slate-50 rounded-2xl border-2 border-slate-100 animate-in fade-in zoom-in-95 duration-200">
                      <div className="grid grid-cols-2 gap-8">
                         <TimeSelect label="Ouverture" value={newException.openTime} onChange={(val) => setNewException(p => ({...p, openTime: val}))} options={timeOptions} />
                         <TimeSelect label="Fermeture" value={newException.closeTime} onChange={(val) => setNewException(p => ({...p, closeTime: val}))} options={timeOptions} />
                      </div>
                      <div className="flex items-center gap-6 border-t-2 border-slate-200 pt-6">
                         <button 
                            type="button" 
                            onClick={() => setNewException(p => ({...p, hasPause: !p.hasPause}))}
                            className={`w-20 h-16 rounded-2xl flex items-center justify-center font-black text-xl transition-all ${newException.hasPause ? 'bg-blue-700 text-white shadow-lg' : 'bg-slate-300 text-slate-500 border-2 border-slate-300'}`}
                         >
                            {newException.hasPause ? 'ON' : 'OFF'}
                         </button>
                         <div className="flex-1">
                            <span className="text-xl font-black uppercase text-slate-700">Pause déjeuner</span>
                         </div>
                         {newException.hasPause && (
                           <div className="flex gap-4 items-center">
                              <TimeSelect label="Début" value={newException.pauseStart} onChange={(val) => setNewException(p => ({...p, pauseStart: val}))} options={timeOptions} />
                              <span className="text-2xl text-slate-300 font-black mt-6">→</span>
                              <TimeSelect label="Fin" value={newException.pauseEnd} onChange={(val) => setNewException(p => ({...p, pauseEnd: val}))} options={timeOptions} />
                           </div>
                         )}
                      </div>
                   </div>
                 )}
                 <div className="flex gap-6">
                    <Button type="submit" fullWidth className="!py-8 !text-2xl uppercase font-black">Enregistrer</Button>
                    {editingId && <Button type="button" variant="outline" onClick={() => { setEditingId(null); resetForms(); }}>Annuler</Button>}
                 </div>
               </form>
            </div>
            <div className="space-y-6">
              {exceptionalSchedules.map(exc => (
                <div key={exc.id} className="bg-white p-8 rounded-3xl border-2 border-slate-100 flex justify-between items-center shadow-sm">
                   <div className="flex items-center gap-10">
                      <div className={`flex flex-col items-center justify-center min-w-[120px] h-20 rounded-xl ${exc.isOpen ? 'bg-blue-100 text-blue-700' : 'bg-red-100 text-red-600'}`}>
                         <span className="text-xl font-black uppercase">{exc.isOpen ? 'Ouvert' : 'Fermé'}</span>
                         {exc.isRecurringYearly && <div className="flex items-center gap-1 text-[10px] font-bold"><RefreshCw size={10}/> ANNUEL</div>}
                      </div>
                      <div>
                         <p className="text-2xl font-black uppercase tracking-tight">
                            {exc.isRecurringYearly ? exc.date.split('-').slice(1).reverse().join('/') : exc.date.split('-').reverse().join('/')}
                            {exc.isRecurringYearly && " (Chaque année)"}
                         </p>
                         <p className="text-xl text-slate-400 font-bold italic">{exc.reason}</p>
                      </div>
                   </div>
                   <div className="flex gap-6">
                      <button onClick={() => { setEditingId(exc.id); setNewException({...exc}); window.scrollTo({top:0, behavior:'smooth'}); }} className="text-blue-600 p-2"><Edit3 size={40} /></button>
                      <button onClick={() => requestDelete('exceptions', exc.id, exc.date)} className="text-red-400 p-2"><Trash2 size={40} /></button>
                   </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'schedules' && (
          <div className="space-y-8 animate-in slide-in-from-right-4">
            <div className="grid grid-cols-1 gap-8">
              {[1, 2, 3, 4, 5, 6, 0].map((dayIndex) => {
                const day = weeklySchedule[dayIndex];
                if (!day) return null;
                return (
                  <div key={dayIndex} className="bg-white p-10 rounded-3xl border-4 border-slate-100 shadow-sm flex flex-col gap-8">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-8">
                        <button onClick={() => handleScheduleUpdate(dayIndex, { isOpen: !day.isOpen })} className={`w-24 h-24 rounded-3xl font-black text-3xl uppercase transition-all shadow-xl ${day.isOpen ? 'bg-blue-700 text-white' : 'bg-slate-300 text-slate-500'}`}>
                          {day.isOpen ? 'OUV' : 'FER'}
                        </button>
                        <h4 className="text-4xl font-black uppercase tracking-tighter text-slate-800">{DAYS_OF_WEEK[dayIndex]}</h4>
                      </div>
                    </div>
                    {day.isOpen && (
                      <div className="space-y-8 animate-in fade-in slide-in-from-top-2 duration-300">
                        <div className="grid grid-cols-2 gap-8">
                           <TimeSelect label="Ouv." value={day.openTime} onChange={(val) => handleScheduleUpdate(dayIndex, { openTime: val })} options={timeOptions} />
                           <TimeSelect label="Ferm." value={day.closeTime} onChange={(val) => handleScheduleUpdate(dayIndex, { closeTime: val })} options={timeOptions} />
                        </div>
                        <div className="flex items-center gap-6 p-6 bg-slate-50 rounded-2xl border-2 border-slate-100">
                           <button 
                              type="button" 
                              onClick={() => handleScheduleUpdate(dayIndex, { hasPause: !day.hasPause })}
                              className={`w-20 h-16 rounded-2xl flex items-center justify-center font-black text-xl transition-all ${day.hasPause ? 'bg-blue-700 text-white shadow-lg' : 'bg-slate-300 text-slate-500 border-2 border-slate-300'}`}
                           >
                              {day.hasPause ? 'ON' : 'OFF'}
                           </button>
                           <div className="flex-1">
                              <span className="text-xl font-black uppercase text-slate-700">Pause déjeuner</span>
                           </div>
                           {day.hasPause && (
                             <div className="flex gap-4 items-center animate-in fade-in zoom-in-95">
                                <TimeSelect label="Début" value={day.pauseStart} onChange={(val) => handleScheduleUpdate(dayIndex, { pauseStart: val })} options={timeOptions} />
                                <span className="text-2xl text-slate-300 font-black mt-6">→</span>
                                <TimeSelect label="Fin" value={day.pauseEnd} onChange={(val) => handleScheduleUpdate(dayIndex, { pauseEnd: val })} options={timeOptions} />
                             </div>
                           )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {activeTab === 'map' && (
          <div className="space-y-10 animate-in slide-in-from-right-4 text-center">
            <div className="bg-white p-12 rounded-3xl border-4 border-slate-100 shadow-sm flex flex-col items-center gap-8">
              <input type="file" accept="image/*" onChange={handleMapUpload} ref={fileInputRef} className="hidden" />
              <Button onClick={() => fileInputRef.current?.click()} variant="secondary" className="!py-8 !px-12 !text-2xl uppercase font-black">Changer Image</Button>
              {centerMap ? (
                <div className="relative inline-block border-8 border-slate-50 rounded-2xl overflow-hidden shadow-sm" onClick={handleMapClick}>
                  <img src={centerMap.imageBase64} alt="Plan du centre" className="max-w-full h-auto" />
                  <div 
                    className="absolute transform -translate-x-1/2 -translate-y-[90%] flex flex-col items-center pointer-events-none" 
                    style={{ left: `${centerMap.marker.x}%`, top: `${centerMap.marker.y}%` }}
                  >
                    <div className="bg-blue-700 text-white text-[10px] font-black px-2 py-1 rounded uppercase whitespace-nowrap mb-1 animate-pulse">
                      Vous êtes ici
                    </div>
                    <MapPin size={32} className="text-blue-700" fill="white" />
                  </div>
                </div>
              ) : <div className="p-40 bg-slate-50 rounded-2xl border-4 border-dashed border-slate-200 text-slate-300 font-black text-4xl uppercase">Aucun Plan du centre</div>}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
           <div className="max-w-4xl mx-auto space-y-12 animate-in slide-in-from-bottom-4">
              <div className="bg-white p-12 rounded-3xl shadow-sm border-4 border-slate-100">
                 <h3 className="text-4xl font-black mb-10 uppercase tracking-tighter text-slate-800">Email du Centre</h3>
                 <div className="space-y-8">
                    <Input label="Email officiel" value={centerEmail} onChange={(e) => setCenterEmail(e.target.value)} />
                    <Button onClick={() => storage.saveCenterEmail(centerEmail)} fullWidth className="!py-8 !text-2xl uppercase font-black">Sauvegarder</Button>
                 </div>
              </div>
              <div className="bg-white p-12 rounded-3xl shadow-sm border-4 border-slate-100">
                 <h3 className="text-4xl font-black mb-10 uppercase tracking-tighter text-slate-800">Changer Code PIN</h3>
                 <div className="flex flex-col items-center gap-10">
                    <div className="flex gap-6">
                      {[0, 1, 2, 3].map((i) => (
                        <div key={i} className={`w-24 h-28 rounded-2xl border-4 flex items-center justify-center text-6xl font-black transition-all ${newPin[i] ? 'border-blue-600 bg-blue-50 shadow-md' : 'border-slate-100 bg-slate-50'}`}>
                          {newPin[i] || ''}
                        </div>
                      ))}
                    </div>
                    <div className="grid grid-cols-3 gap-6 w-full max-md:max-w-xs">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
                        <button key={num} onClick={() => handleNumClick(num.toString())} className="h-28 rounded-2xl bg-white shadow-sm border-4 border-slate-50 text-5xl font-black text-slate-700 active:scale-95 transition-all">{num}</button>
                      ))}
                      <button onClick={() => setNewPin('')} className="h-28 rounded-2xl bg-slate-50 border-4 border-slate-100 text-2xl font-black uppercase text-slate-400">CLR</button>
                      <button onClick={() => handleNumClick('0')} className="h-28 rounded-2xl bg-white shadow-sm border-4 border-slate-100 text-5xl font-black text-slate-700 active:scale-95 transition-all">0</button>
                      <button onClick={() => setNewPin(p => p.slice(0, -1))} className="h-28 rounded-2xl bg-slate-50 border-4 border-slate-100 text-2xl font-black uppercase text-slate-400">DEL</button>
                    </div>
                    {pinMessage && <div className="p-6 bg-blue-50 text-blue-800 rounded-2xl font-black text-2xl uppercase w-full text-center shadow-inner">{pinMessage}</div>}
                    <Button onClick={handleSavePin} fullWidth disabled={newPin.length !== 4} className="!py-10 !text-3xl uppercase font-black">Valider PIN</Button>
                 </div>
              </div>
           </div>
        )}
      </div>
    </div>
  );
};
