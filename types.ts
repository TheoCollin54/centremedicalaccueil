
export interface AppointmentData {
  id: string;
  civility: string;
  otherCivility: string;
  lastName: string;
  firstName: string;
  reason: string;
  date: string;
  time: string;
  assignedDoctorId?: string; // ID du praticien attribué automatiquement
  createdAt: string;
}

export type FormStep = 'home' | 'form' | 'success' | 'consult' | 'specialties' | 'doctors' | 'documents' | 'rules' | 'map' | 'schedules' | 'practical-info' | 'admin-login' | 'admin-dashboard';

export interface FormErrors {
  civility?: boolean;
  otherCivility?: boolean;
  lastName?: boolean;
  firstName?: boolean;
  reason?: boolean;
  date?: boolean;
  time?: boolean;
}

export interface Doctor {
  id: string;
  firstName: string;
  lastName: string;
  specialty: string;
  email: string; // Obligatoire
  active: boolean; // Statut actif/inactif
  photoBase64?: string; // Photo du praticien
}

export interface Specialty {
  id: string;
  name: string;
  imageBase64?: string; // Image de la spécialité
}

export interface MedicalDocument {
  id: string;
  type: 'text' | 'file';
  title: string;
  description?: string;
  contentHtml: string;
  fileBase64?: string;
  fileName?: string;
  fileType?: string;
}

export interface PracticalInfo {
  id: string;
  title: string;
  contentHtml: string;
}

export interface CenterRule {
  id: string;
  text: string;
  details?: string;
}

export interface CenterMap {
  imageBase64: string;
  marker: {
    x: number;
    y: number;
  };
}

export interface DaySchedule {
  isOpen: boolean;
  openTime: string;
  closeTime: string;
  hasPause: boolean;
  pauseStart: string;
  pauseEnd: string;
}

export type WeeklySchedule = DaySchedule[];

export interface ExceptionalSchedule {
  id: string;
  date: string; // Format YYYY-MM-DD
  isOpen: boolean;
  openTime: string;
  closeTime: string;
  hasPause: boolean;
  pauseStart: string;
  pauseEnd: string;
  reason: string;
  isRecurringYearly: boolean;
}
