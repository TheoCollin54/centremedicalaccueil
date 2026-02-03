
import { Doctor } from '../types';
import { getDoctors, getAppointments } from './storage';

export const selectAvailableGeneralPractitioner = (date: string, time: string): Doctor | null => {
  const doctors = getDoctors();
  const appointments = getAppointments();

  // 1. Filtrer les médecins généralistes actifs
  const activeGPs = doctors.filter(d => 
    d.specialty === 'Médecine générale' && d.active === true
  );

  if (activeGPs.length === 0) return null;

  // 2. Exclure ceux qui sont occupés à ce créneau exact
  const availableGPs = activeGPs.filter(doc => {
    const isOccupied = appointments.some(a => 
      a.date === date && a.time === time && a.assignedDoctorId === doc.id
    );
    return !isOccupied;
  });

  if (availableGPs.length === 0) return null;

  // 3. Stratégie de rotation équitable : celui qui a le moins de rendez-vous
  return availableGPs.reduce((prev, curr) => {
    const countPrev = appointments.filter(a => a.assignedDoctorId === prev.id).length;
    const countCurr = appointments.filter(a => a.assignedDoctorId === curr.id).length;
    return countPrev <= countCurr ? prev : curr;
  });
};
