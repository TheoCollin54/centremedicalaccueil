
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { CalendarPicker } from './ui/CalendarPicker';
import { AppointmentData, FormErrors, DaySchedule, ExceptionalSchedule } from '../types';
import { getWeeklySchedule, getExceptionalSchedules, getBookedTimeSlots, saveAppointment, getCenterEmail } from '../utils/storage';
import { selectAvailableGeneralPractitioner } from '../utils/assignmentService';
import { emailService } from '../services/emailService';

interface AppointmentFormProps {
  onSuccess: () => void;
  onCancel: () => void;
}

const REASONS = [
  "Consultation Générale",
  "Renouvellement d'ordonnance",
  "Certificat médical",
  "Vaccination",
  "Suivi pédiatrique",
  "Urgence relative"
];

const CIVILITY_OPTIONS = [
  "M.",
  "Mme",
  "Autre",
  "Ne pas renseigner"
];

export const AppointmentForm: React.FC<AppointmentFormProps> = ({ onSuccess, onCancel }) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState<Omit<AppointmentData, 'id' | 'createdAt'>>({
    civility: '',
    otherCivility: '',
    lastName: '',
    firstName: '',
    reason: '',
    date: '',
    time: ''
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const today = new Date().toISOString().split('T')[0];
  
  const weeklySchedule = useMemo(() => getWeeklySchedule(), []);
  const exceptions = useMemo(() => getExceptionalSchedules(), []);

  /**
   * Helper pour vérifier si une date (YYYY-MM-DD) correspond à une exception,
   * en prenant en compte la récurrence annuelle.
   */
  const findMatchingException = useCallback((dateStr: string): ExceptionalSchedule | undefined => {
    if (!dateStr) return undefined;
    const [y, m, d] = dateStr.split('-');
    
    return exceptions.find(exc => {
      // Correspondance exacte
      if (exc.date === dateStr) return true;
      
      // Correspondance annuelle récurrente (même mois et même jour)
      if (exc.isRecurringYearly) {
        const [excY, excM, excD] = exc.date.split('-');
        return excM === m && excD === d;
      }
      
      return false;
    });
  }, [exceptions]);

  // Détermine si une date donnée est fermée (hebdomadaire ou exceptionnel)
  const isDateDisabled = useCallback((dateStr: string) => {
    // 1. Chercher une exception pour cette date exacte ou récurrente
    const exception = findMatchingException(dateStr);
    if (exception) {
      return !exception.isOpen;
    }

    // 2. Sinon, utiliser le planning hebdomadaire standard
    const dateObj = new Date(dateStr);
    const dayIndex = dateObj.getDay();
    const daySchedule = weeklySchedule[dayIndex];
    return daySchedule ? !daySchedule.isOpen : true;
  }, [weeklySchedule, findMatchingException]);

  // Détermine le planning effectif pour le jour sélectionné
  const effectiveDaySchedule = useMemo((): DaySchedule | null => {
    if (!formData.date) return null;

    const exception = findMatchingException(formData.date);
    if (exception) {
      return {
        isOpen: exception.isOpen,
        openTime: exception.openTime,
        closeTime: exception.closeTime,
        hasPause: exception.hasPause,
        pauseStart: exception.pauseStart,
        pauseEnd: exception.pauseEnd
      };
    }

    const dateObj = new Date(formData.date);
    const dayIndex = dateObj.getDay();
    return weeklySchedule[dayIndex];
  }, [formData.date, weeklySchedule, findMatchingException]);

  const selectedDateIsClosed = useMemo(() => {
    return effectiveDaySchedule ? !effectiveDaySchedule.isOpen : false;
  }, [effectiveDaySchedule]);

  const timeSlots = useMemo(() => {
    if (!formData.date || !effectiveDaySchedule || !effectiveDaySchedule.isOpen) return [];

    const slots: string[] = [];
    
    const toMinutes = (timeStr: string) => {
      const [h, m] = timeStr.split(':').map(Number);
      return h * 60 + m;
    };

    const openMinutes = toMinutes(effectiveDaySchedule.openTime);
    const closeMinutes = toMinutes(effectiveDaySchedule.closeTime);
    const pauseStartMinutes = effectiveDaySchedule.hasPause ? toMinutes(effectiveDaySchedule.pauseStart) : -1;
    const pauseEndMinutes = effectiveDaySchedule.hasPause ? toMinutes(effectiveDaySchedule.pauseEnd) : -1;
    
    const now = new Date();
    const isToday = formData.date === today;
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    for (let h = 0; h < 24; h++) {
      for (let m = 0; m < 60; m += 30) {
        const slotTimeMinutes = h * 60 + m;
        if (slotTimeMinutes < openMinutes || slotTimeMinutes >= closeMinutes) continue;
        if (effectiveDaySchedule.hasPause && slotTimeMinutes >= pauseStartMinutes && slotTimeMinutes < pauseEndMinutes) continue;
        if (isToday && slotTimeMinutes <= currentMinutes + 30) continue; // Marge de 30min
        
        const timeString = `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
        slots.push(timeString);
      }
    }
    return slots;
  }, [formData.date, today, effectiveDaySchedule]);

  useEffect(() => {
    if (formData.time && !timeSlots.includes(formData.time) && timeSlots.length > 0) {
      setFormData(prev => ({ ...prev, time: '' }));
    }
  }, [timeSlots, formData.time]);

  const validate = (): boolean => {
    const newErrors: FormErrors = {};
    let isValid = true;
    if (!formData.civility) { newErrors.civility = true; isValid = false; }
    if (formData.civility === 'Autre' && !formData.otherCivility.trim()) { newErrors.otherCivility = true; isValid = false; }
    if (!formData.lastName.trim()) { newErrors.lastName = true; isValid = false; }
    if (!formData.firstName.trim()) { newErrors.firstName = true; isValid = false; }
    if (!formData.reason) { newErrors.reason = true; isValid = false; }
    if (!formData.date) { newErrors.date = true; isValid = false; }
    if (!selectedDateIsClosed && !formData.time) { newErrors.time = true; isValid = false; }
    setErrors(newErrors);
    return isValid;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      setIsSubmitting(true);
      
      const practitioner = selectAvailableGeneralPractitioner(formData.date, formData.time);
      if (!practitioner) {
        alert("Désolé, aucun praticien n'est disponible sur ce créneau horaire.");
        setIsSubmitting(false);
        return;
      }

      const apptId = Math.random().toString(36).substring(2, 11);
      const appt: AppointmentData = {
        ...formData,
        id: apptId,
        assignedDoctorId: practitioner.id,
        createdAt: new Date().toISOString()
      };

      saveAppointment(appt);
      await emailService.notifyDoctor(getCenterEmail(), practitioner, appt);

      setTimeout(() => {
        setIsSubmitting(false);
        onSuccess();
      }, 800);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex-1 flex flex-col p-6 gap-6 animate-in slide-in-from-right-8 duration-500 w-full max-w-5xl mx-auto h-full">
      <div className="space-y-6">
        <h2 className="text-4xl font-black text-slate-800 border-b-4 border-blue-600 pb-2 uppercase tracking-tighter">Nouveau Rendez-vous</h2>
        
        <div className="space-y-4">
          <Select 
            label="Civilité" 
            name="civility" 
            options={CIVILITY_OPTIONS} 
            value={formData.civility} 
            onChange={(e) => setFormData(prev => ({...prev, civility: e.target.value}))} 
            error={errors.civility} 
            errorMessage="Requis" 
          />
          {formData.civility === 'Autre' && (
            <Input 
              label="Précisez" 
              name="otherCivility" 
              value={formData.otherCivility} 
              onChange={(e) => setFormData(prev => ({...prev, otherCivility: e.target.value}))} 
            />
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input 
            label="Nom" 
            name="lastName" 
            value={formData.lastName} 
            onChange={(e) => setFormData(prev => ({...prev, lastName: e.target.value}))} 
            error={errors.lastName} 
          />
          <Input 
            label="Prénom" 
            name="firstName" 
            value={formData.firstName} 
            onChange={(e) => setFormData(prev => ({...prev, firstName: e.target.value}))} 
            error={errors.firstName} 
          />
        </div>

        <Select 
          label="Motif" 
          name="reason" 
          options={REASONS} 
          value={formData.reason} 
          onChange={(e) => setFormData(prev => ({...prev, reason: e.target.value}))} 
          error={errors.reason} 
        />

        <div className="grid grid-cols-2 gap-4">
          <CalendarPicker 
            label="Date" 
            value={formData.date} 
            onChange={(date) => setFormData(prev => ({...prev, date, time: ''}))} 
            minDate={today} 
            isDateDisabled={isDateDisabled}
            error={errors.date} 
          />
          <div className="flex flex-col gap-1">
            <Select 
              label="Heure" 
              name="time" 
              value={formData.time} 
              onChange={(e) => setFormData(prev => ({...prev, time: e.target.value}))} 
              options={timeSlots} 
              disabled={!formData.date || selectedDateIsClosed || timeSlots.length === 0} 
              error={errors.time} 
            />
            {formData.date && selectedDateIsClosed && (
              <span className="text-red-500 text-sm font-bold uppercase animate-pulse">Le centre est fermé à cette date</span>
            )}
            {formData.date && !selectedDateIsClosed && timeSlots.length === 0 && (
              <span className="text-amber-600 text-sm font-bold uppercase">Plus de créneaux aujourd'hui</span>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-end mt-4 min-h-[160px]">
         <div className="bg-blue-50 border-2 border-blue-100 rounded-3xl p-10 relative overflow-hidden flex flex-col gap-4 shadow-sm">
            <h3 className="text-blue-900 font-black text-3xl uppercase tracking-tighter">Attribution automatique</h3>
            <p className="text-2xl text-blue-950/80 leading-snug font-bold">Un médecin généraliste disponible vous sera attribué automatiquement après validation.</p>
         </div>
      </div>

      <div className="mt-auto pt-6 space-y-6">
        <Button 
          type="submit" 
          fullWidth 
          disabled={isSubmitting || selectedDateIsClosed || (formData.date !== '' && timeSlots.length === 0)}
        >
          {isSubmitting ? 'Traitement...' : 'Confirmer'}
        </Button>
        <Button type="button" variant="outline" fullWidth onClick={onCancel}>
          Annuler
        </Button>
      </div>
    </form>
  );
};
