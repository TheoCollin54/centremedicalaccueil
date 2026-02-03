
import React, { useEffect, useState, useMemo } from 'react';
import { Button } from './ui/Button';
import { getWeeklySchedule, getExceptionalSchedules } from '../utils/storage';
import { WeeklySchedule, ExceptionalSchedule } from '../types';
import { RefreshCw } from 'lucide-react';

interface SchedulesScreenProps {
  onBack: () => void;
}

const DAYS_OF_WEEK = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];

export const SchedulesScreen: React.FC<SchedulesScreenProps> = ({ onBack }) => {
  const [schedule, setSchedule] = useState<WeeklySchedule>([]);
  const [exceptions, setExceptions] = useState<ExceptionalSchedule[]>([]);
  const [currentDayIndex, setCurrentDayIndex] = useState<number>(0);

  useEffect(() => {
    setSchedule(getWeeklySchedule());
    setExceptions(getExceptionalSchedules());
    setCurrentDayIndex(new Date().getDay());
  }, []);

  const upcomingExceptions = useMemo(() => {
    const now = new Date();
    const todayStart = new Date(now.setHours(0,0,0,0));
    const thirtyDaysLater = new Date();
    thirtyDaysLater.setDate(todayStart.getDate() + 30);
    
    return exceptions.filter(exc => {
      let excDate = new Date(exc.date);
      if (exc.isRecurringYearly) {
        // Pour les récurrents, on teste l'année en cours et l'année prochaine
        const currentYearDate = new Date(now.getFullYear(), excDate.getMonth(), excDate.getDate());
        const nextYearDate = new Date(now.getFullYear() + 1, excDate.getMonth(), excDate.getDate());
        
        return (currentYearDate >= todayStart && currentYearDate <= thirtyDaysLater) ||
               (nextYearDate >= todayStart && nextYearDate <= thirtyDaysLater);
      }
      return excDate >= todayStart && excDate <= thirtyDaysLater;
    }).sort((a,b) => {
        const getEffectiveDate = (exc: ExceptionalSchedule) => {
            const d = new Date(exc.date);
            if (!exc.isRecurringYearly) return d;
            const currentYearDate = new Date(now.getFullYear(), d.getMonth(), d.getDate());
            return currentYearDate >= todayStart ? currentYearDate : new Date(now.getFullYear() + 1, d.getMonth(), d.getDate());
        };
        return getEffectiveDate(a).getTime() - getEffectiveDate(b).getTime();
    });
  }, [exceptions]);

  const formatHour = (h: string) => h.replace(':', 'h');

  return (
    <div className="flex-1 flex flex-col p-6 animate-in slide-in-from-right-8 duration-500">
      <div className="mb-10 border-b-4 border-blue-600 pb-4">
         <h2 className="text-4xl font-black text-slate-800 uppercase tracking-tighter">Horaires d'ouverture</h2>
      </div>

      <div className="flex-1 overflow-y-auto pr-2 space-y-10">
        {upcomingExceptions.length > 0 && (
          <div className="w-full animate-in slide-in-from-top-4 duration-500">
             <div className="bg-amber-50 border-4 border-amber-200 rounded-3xl p-10 shadow-lg">
                <h3 className="text-4xl font-black uppercase tracking-tighter text-amber-800 mb-8 flex items-center gap-4">
                    Exceptions à venir
                </h3>
                <div className="space-y-4">
                  {upcomingExceptions.map(exc => (
                    <div key={exc.id} className="flex flex-col md:flex-row items-center gap-6 bg-white/60 p-6 rounded-2xl border border-amber-100">
                       <div className="flex-1 text-center md:text-left">
                          <p className="text-3xl font-black text-slate-800 uppercase tracking-tight flex items-center justify-center md:justify-start gap-3">
                            {new Date(exc.date).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' })}
                            {exc.isRecurringYearly && <RefreshCw size={24} className="text-amber-600 animate-spin-slow" style={{ animationDuration: '10s' }} />}
                          </p>
                          <p className="text-2xl text-amber-900 font-bold">
                            {exc.reason}
                            {exc.isRecurringYearly && <span className="text-lg opacity-60 ml-3">(Annuel)</span>}
                          </p>
                       </div>
                       <div className="px-8 py-3 bg-amber-200 rounded-xl text-2xl font-black text-amber-900 text-center min-w-[250px]">
                          {exc.isOpen ? (
                            exc.hasPause ? (
                              <span>{formatHour(exc.openTime)}–{formatHour(exc.pauseStart)} / {formatHour(exc.pauseEnd)}–{formatHour(exc.closeTime)}</span>
                            ) : (
                              <span>{formatHour(exc.openTime)} – {formatHour(exc.closeTime)}</span>
                            )
                          ) : 'FERMÉ'}
                       </div>
                    </div>
                  ))}
                </div>
             </div>
          </div>
        )}

        <div className="bg-white border-4 border-slate-100 rounded-3xl p-10 shadow-sm mx-auto w-full">
           <p className="text-3xl font-black uppercase tracking-[0.2em] text-blue-800 mb-10">Horaires habituels</p>
           <div className="space-y-5 text-2xl font-bold">
             {[1, 2, 3, 4, 5, 6, 0].map(dayIndex => {
                const day = schedule[dayIndex];
                const isToday = currentDayIndex === dayIndex;
                return (
                  <div key={dayIndex} className={`flex justify-between py-5 px-8 rounded-2xl ${isToday ? 'bg-blue-100 font-black text-blue-900 ring-4 ring-blue-200' : 'text-slate-600'}`}>
                      <span className="w-48 text-left uppercase tracking-tight">{DAYS_OF_WEEK[dayIndex]}</span>
                      <span className="flex-1 text-right">
                        {day?.isOpen ? (day.hasPause ? <span>{formatHour(day.openTime)} – {formatHour(day.pauseStart)} / {formatHour(day.pauseEnd)} – {formatHour(day.closeTime)}</span> : <span>{formatHour(day.openTime)} – {formatHour(day.closeTime)}</span>) : <span className="text-slate-400 italic font-medium">Fermé</span>}
                      </span>
                  </div>
                );
             })}
           </div>
        </div>
      </div>

      <div className="mt-8 pt-8 border-t-4 border-slate-100">
        <Button type="button" variant="outline" fullWidth onClick={onBack}>Retour</Button>
      </div>
    </div>
  );
};
