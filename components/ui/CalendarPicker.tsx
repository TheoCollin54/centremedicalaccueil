
import React, { useState, useEffect } from 'react';

interface CalendarPickerProps {
  label: string;
  value: string;
  onChange: (date: string) => void;
  minDate?: string;
  isDateDisabled?: (date: string) => boolean;
  error?: boolean;
  errorMessage?: string;
}

export const CalendarPicker: React.FC<CalendarPickerProps> = ({
  label,
  value,
  onChange,
  minDate,
  isDateDisabled,
  error,
  errorMessage,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [viewDate, setViewDate] = useState(new Date());

  useEffect(() => {
    if (value) {
      const date = new Date(value);
      if (!isNaN(date.getTime())) {
        setViewDate(date);
      }
    }
  }, [value, isOpen]);

  const daysInMonth = (year: number, month: number) => new Date(year, month + 1, 0).getDate();
  const firstDayOfMonth = (year: number, month: number) => {
    const day = new Date(year, month, 1).getDay();
    return day === 0 ? 6 : day - 1;
  };

  const months = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
  const daysShort = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

  const handlePrevMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() - 1, 1));
  };

  const handleNextMonth = (e: React.MouseEvent) => {
    e.stopPropagation();
    setViewDate(new Date(viewDate.getFullYear(), viewDate.getMonth() + 1, 1));
  };

  const handleDayClick = (day: number) => {
    const month = (viewDate.getMonth() + 1).toString().padStart(2, '0');
    const d = day.toString().padStart(2, '0');
    const dateStr = `${viewDate.getFullYear()}-${month}-${d}`;
    onChange(dateStr);
    setIsOpen(false);
  };

  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const numDays = daysInMonth(year, month);
  const startDay = firstDayOfMonth(year, month);

  const renderDays = () => {
    const days = [];
    for (let i = 0; i < startDay; i++) {
      days.push(<div key={`empty-${i}`} />);
    }
    for (let d = 1; d <= numDays; d++) {
        const currentStr = `${year}-${(month + 1).toString().padStart(2, '0')}-${d.toString().padStart(2, '0')}`;
        const isSelected = value === currentStr;
        const now = new Date();
        const isToday = now.getFullYear() === year && now.getMonth() === month && now.getDate() === d;
        
        const isBeforeMinDate = minDate ? currentStr < minDate : false;
        const isExternallyDisabled = isDateDisabled ? isDateDisabled(currentStr) : false;
        const isDisabled = isBeforeMinDate || isExternallyDisabled;

        days.push(
          <button
            key={d}
            type="button"
            disabled={isDisabled}
            onClick={(e) => { e.stopPropagation(); handleDayClick(d); }}
            className={`
              h-16 w-full rounded-xl flex flex-col items-center justify-center text-xl font-bold transition-all duration-200 relative
              ${isSelected ? 'bg-blue-700 text-white shadow-md scale-105' : ''}
              ${!isSelected && !isDisabled ? 'bg-slate-50 text-slate-700 hover:bg-blue-50 active:bg-blue-100' : ''}
              ${isDisabled ? 'opacity-30 cursor-not-allowed bg-slate-100 text-slate-300' : ''}
              ${isToday && !isSelected ? 'border-4 border-blue-400 text-blue-800' : ''}
            `}
          >
            <span>{d}</span>
            {isExternallyDisabled && !isSelected && (
              <span className="absolute bottom-1 w-1.5 h-1.5 bg-red-400 rounded-full" />
            )}
          </button>
        );
    }
    return days;
  };

  const formattedValue = value 
    ? new Date(value).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) 
    : 'Choisir une date...';

  return (
    <div className="flex flex-col gap-3">
      <label className="text-xl font-bold text-slate-700 ml-1 uppercase tracking-tight">
        {label} <span className="text-blue-700">*</span>
      </label>
      
      <div 
        onClick={() => setIsOpen(true)}
        className={`
          relative w-full p-6 text-2xl rounded-xl border-2 bg-white shadow-sm transition-all cursor-pointer flex items-center justify-between font-bold
          ${error 
            ? 'border-red-500 focus:ring-4 focus:ring-red-100' 
            : 'border-slate-200 hover:border-blue-400 active:border-blue-500 active:ring-4 active:ring-blue-100'
          }
        `}
      >
        <span className={`capitalize ${value ? 'text-slate-800' : 'text-slate-400'}`}>
          {formattedValue}
        </span>
      </div>

      {error && errorMessage && (
        <span className="text-red-500 text-lg ml-1 font-medium animate-pulse">
          {errorMessage}
        </span>
      )}

      {isOpen && (
        <div className="modal-overlay fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="absolute inset-0" onClick={() => setIsOpen(false)} />
          <div className="modal-content bg-white rounded-3xl shadow-2xl w-full max-w-xl overflow-hidden animate-in zoom-in-95 duration-200 relative z-10 flex flex-col max-h-[90vh]">
            <div className="bg-blue-700 p-8 text-white flex items-center justify-between shrink-0">
              <h3 className="text-3xl font-black uppercase tracking-tighter">
                {months[month]} {year}
              </h3>
              <div className="flex gap-4">
                 <button type="button" onClick={handlePrevMonth} className="px-5 py-3 hover:bg-blue-800 active:bg-blue-900 rounded-xl font-black text-xl border-2 border-white/20 uppercase">Préc.</button>
                 <button type="button" onClick={handleNextMonth} className="px-5 py-3 hover:bg-blue-800 active:bg-blue-900 rounded-xl font-black text-xl border-2 border-white/20 uppercase">Suiv.</button>
              </div>
            </div>
            <div className="p-8 overflow-y-auto">
              <div className="grid grid-cols-7 mb-4 text-center">
                {daysShort.map(day => (
                  <div key={day} className="text-slate-400 font-black text-lg uppercase tracking-widest py-2">
                    {day}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 gap-4">
                {renderDays()}
              </div>
              <div className="mt-8 pt-4 border-t border-slate-100 flex items-center gap-4 text-slate-400 font-bold text-sm uppercase">
                 <div className="flex items-center gap-2"><div className="w-3 h-3 bg-red-400 rounded-full" /> Fermé</div>
                 <div className="flex items-center gap-2"><div className="w-3 h-3 border-2 border-blue-400 rounded-full" /> Aujourd'hui</div>
              </div>
            </div>
            <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-center shrink-0">
              <button type="button" onClick={() => setIsOpen(false)} className="py-5 px-16 rounded-xl text-slate-600 font-black text-2xl bg-white border-2 border-slate-200 shadow-sm uppercase tracking-widest">Fermer</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
