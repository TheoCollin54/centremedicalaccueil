
import { Doctor, Specialty, MedicalDocument, PracticalInfo, CenterRule, CenterMap, WeeklySchedule, DaySchedule, AppointmentData, ExceptionalSchedule } from '../types';

const KEYS = {
  PIN: 'medikiosk_pin',
  CENTER_EMAIL: 'medikiosk_center_email',
  SPECIALTIES: 'medikiosk_specialties',
  DOCTORS: 'medikiosk_doctors',
  DOCUMENTS: 'medikiosk_documents',
  PRACTICAL_INFO: 'medikiosk_practical_info',
  RULES: 'medikiosk_rules',
  MAP: 'medikiosk_map',
  APPOINTMENTS: 'medikiosk_appointments',
  WEEKLY_SCHEDULE: 'medikiosk_weekly_schedule',
  EXCEPTIONAL_SCHEDULES: 'medikiosk_exceptional_schedules',
  TILE_IMAGES: 'medikiosk_tile_images',
};

const generateId = () => {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID();
    }
  } catch (e) { /* ignore */ }
  return Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
};

// --- TILE IMAGES ---
export const getTileImages = (): Record<string, string> => {
  const data = localStorage.getItem(KEYS.TILE_IMAGES);
  return data ? JSON.parse(data) : {};
};

export const saveTileImage = (key: string, base64: string): void => {
  const images = getTileImages();
  images[key] = base64;
  localStorage.setItem(KEYS.TILE_IMAGES, JSON.stringify(images));
};

// --- DEFAULT DATA ---

const DEFAULT_PRACTICAL_INFO: PracticalInfo[] = [
  {
    id: 'info_1',
    title: 'Accès et Parking',
    contentHtml: '<h3>Se rendre au centre</h3><p>Le centre est accessible via la ligne de bus 12 (arrêt "Santé").</p><p>Un parking gratuit de 50 places est à votre disposition derrière le bâtiment. Des places PMR sont situées juste devant l\'entrée principale.</p>'
  },
  {
    id: 'info_2',
    title: 'Tarifs et Remboursements',
    contentHtml: '<h3>Honoraires</h3><p>Le centre applique les tarifs conventionnés de Secteur 1. Nous acceptons la carte vitale pour le tiers-payant.</p><p>Les modes de paiement acceptés sont : Carte Bancaire, Chèques et Espèces.</p>'
  },
  {
    id: 'info_3',
    title: 'Urgences après fermeture',
    contentHtml: '<h3>En dehors des horaires d\'ouverture</h3><p>Pour toute urgence vitale, composez immédiatement le <b>15</b>.</p><p>La maison médicale de garde la plus proche se situe à l\'Hôpital Central (Tél: 01 23 45 67 89).</p>'
  }
];

// Existing defaults...
const DEFAULT_DOCTORS: Doctor[] = [
    { id: 'doc_1', firstName: 'Alice', lastName: 'Martin', specialty: 'Médecine générale', email: 'dr.martin@centre-medical.fr', active: true },
    { id: 'doc_2', firstName: 'Jean', lastName: 'Dupont', specialty: 'Médecine générale', email: 'dr.dupont@centre-medical.fr', active: true },
    { id: 'doc_3', firstName: 'Claire', lastName: 'Lefebvre', specialty: 'Ophtalmologie', email: 'dr.lefebvre@centre-medical.fr', active: true },
    { id: 'doc_4', firstName: 'Marc', lastName: 'Garcia', specialty: 'Cardiologie', email: 'dr.garcia@centre-medical.fr', active: true }
];

const DEFAULT_DOCUMENTS: MedicalDocument[] = [
  {
    id: 'doc_info_1',
    type: 'text',
    title: 'Le Tiers-Payant',
    description: 'Comprendre comment fonctionne la dispense d\'avance de frais.',
    contentHtml: '<h3>Dispense d\'avance de frais</h3><p>Notre centre pratique le tiers-payant intégral sur la part obligatoire pour tous les patients munis d\'une <b>Carte Vitale à jour</b>.</p><p>Pour la part complémentaire (mutuelle), nous avons des conventions avec la majority des organismes. Veuillez présenter votre carte de mutuelle à l\'accueil.</p>'
  },
  {
    id: 'doc_info_2',
    type: 'text',
    title: 'Préparation aux examens',
    description: 'Consignes avant une prise de sang ou un examen cardiologique.',
    contentHtml: '<h3>Consignes importantes</h3><ul><li><b>Prise de sang :</b> Venir à jeun (ne pas manger ni boire de boissons sucrées 12h avant).</li><li><b>Électrocardiogramme :</b> Ne pas appliquer de crème ou d\'huile sur le torse le jour de l\'examen.</li></ul>'
  }
];

const DEFAULT_RULES: CenterRule[] = [
  { id: 'rule_1', text: 'Carte Vitale obligatoire', details: 'Merci de présenter votre carte vitale à chaque consultation pour la mise à jour de votre dossier.' },
  { id: 'rule_2', text: 'Ponctualité', details: 'En cas de retard de plus de 15 minutes, le praticien se réserve le droit de reporter votre rendez-vous.' },
  { id: 'rule_3', text: 'Respect et Silence', details: 'Pour le confort des patients et la concentration des médecins, merci de maintenir un niveau sonore bas en salle d\'attente.' },
  { id: 'rule_4', text: 'Hygiène', details: 'Le port du masque est fortement recommandé en cas de toux ou de fièvre.' }
];

const DEFAULT_EXCEPTIONS: ExceptionalSchedule[] = [
  {
    id: 'exc_1',
    date: '2025-05-01',
    isOpen: false,
    openTime: '08:00',
    closeTime: '19:00',
    hasPause: false,
    pauseStart: '12:00',
    pauseEnd: '14:00',
    reason: 'Fête du Travail',
    isRecurringYearly: true
  },
  {
    id: 'exc_2',
    date: '2025-07-14',
    isOpen: false,
    openTime: '08:00',
    closeTime: '19:00',
    hasPause: false,
    pauseStart: '12:00',
    pauseEnd: '14:00',
    reason: 'Fête Nationale',
    isRecurringYearly: true
  }
];

const DEFAULT_MAP: CenterMap = {
  imageBase64: 'https://www.archifacile.fr/plan/a5badf215f962ef1-750E750.jpg',
  marker: { x: 50, y: 45 }
};

// --- CENTER EMAIL ---
export const getCenterEmail = (): string => {
  return localStorage.getItem(KEYS.CENTER_EMAIL) || 'contact@centre-medical-demo.fr';
};

export const saveCenterEmail = (email: string): void => {
  localStorage.setItem(KEYS.CENTER_EMAIL, email);
};

// --- APPOINTMENTS ---
export const getAppointments = (): AppointmentData[] => {
  const data = localStorage.getItem(KEYS.APPOINTMENTS);
  return data ? JSON.parse(data) : [];
};

export const saveAppointment = (appt: AppointmentData): void => {
  const appointments = getAppointments();
  appointments.push(appt);
  localStorage.setItem(KEYS.APPOINTMENTS, JSON.stringify(appointments));
};

export const getBookedTimeSlots = (date: string): string[] => {
  return getAppointments()
    .filter(a => a.date === date)
    .map(a => a.time);
};

// --- DOCTORS ---
export const getDoctors = (): Doctor[] => {
  const data = localStorage.getItem(KEYS.DOCTORS);
  if (data) return JSON.parse(data);
  localStorage.setItem(KEYS.DOCTORS, JSON.stringify(DEFAULT_DOCTORS));
  return DEFAULT_DOCTORS;
};

export const getDoctorsBySpecialty = (specialty: string): Doctor[] => {
  return getDoctors().filter(doc => doc.specialty === specialty);
};

export const addDoctor = (doctor: Omit<Doctor, 'id'>): Doctor => {
  const doctors = getDoctors();
  const newDoc: Doctor = { ...doctor, id: generateId() };
  doctors.push(newDoc);
  localStorage.setItem(KEYS.DOCTORS, JSON.stringify(doctors));
  return newDoc;
};

export const updateDoctor = (id: string, updatedDoc: Partial<Doctor>): void => {
  const doctors = getDoctors().map(d => d.id === id ? { ...d, ...updatedDoc } : d);
  localStorage.setItem(KEYS.DOCTORS, JSON.stringify(doctors));
};

export const deleteDoctor = (id: string): void => {
  const doctors = getDoctors().filter(d => d.id !== id);
  localStorage.setItem(KEYS.DOCTORS, JSON.stringify(doctors));
};

// --- SPECIALTIES ---
export const getSpecialties = (): Specialty[] => {
  const data = localStorage.getItem(KEYS.SPECIALTIES);
  if (data) return JSON.parse(data);
  const defaultSpecs: Specialty[] = [
    { id: 'spec_1', name: 'Médecine générale', imageBase64: 'https://i.ibb.co/s9jkBLNc/stethoscope-2617701.jpg' },
    { id: 'spec_2', name: 'Ophtalmologie', imageBase64: 'https://i.ibb.co/DFbtsJq/doctor-9681592-1920.png' },
    { id: 'spec_3', name: 'Cardiologie', imageBase64: 'https://i.ibb.co/Ndz2b4WW/doctor-9643124.jpg' },
    { id: 'spec_4', name: 'Dermatologie' }
  ];
  localStorage.setItem(KEYS.SPECIALTIES, JSON.stringify(defaultSpecs));
  return defaultSpecs;
};

export const addSpecialty = (name: string, imageBase64?: string): Specialty => {
  const specialties = getSpecialties();
  const newSpec: Specialty = { id: generateId(), name, imageBase64 };
  specialties.push(newSpec);
  localStorage.setItem(KEYS.SPECIALTIES, JSON.stringify(specialties));
  return newSpec;
};

export const updateSpecialty = (id: string, name: string, imageBase64?: string): void => {
  const specialties = getSpecialties().map(s => s.id === id ? { ...s, name, imageBase64 } : s);
  localStorage.setItem(KEYS.SPECIALTIES, JSON.stringify(specialties));
};

export const deleteSpecialty = (id: string): void => {
  const specialties = getSpecialties().filter(s => s.id !== id);
  localStorage.setItem(KEYS.SPECIALTIES, JSON.stringify(specialties));
};

// --- PRACTICAL INFO ---
export const getPracticalInfo = (): PracticalInfo[] => {
  const data = localStorage.getItem(KEYS.PRACTICAL_INFO);
  if (data) return JSON.parse(data);
  localStorage.setItem(KEYS.PRACTICAL_INFO, JSON.stringify(DEFAULT_PRACTICAL_INFO));
  return DEFAULT_PRACTICAL_INFO;
};

export const addPracticalInfo = (info: Omit<PracticalInfo, 'id'>): PracticalInfo => {
  const infos = getPracticalInfo();
  const newInfo: PracticalInfo = { ...info, id: generateId() };
  infos.push(newInfo);
  localStorage.setItem(KEYS.PRACTICAL_INFO, JSON.stringify(infos));
  return newInfo;
};

export const updatePracticalInfo = (id: string, updatedInfo: Partial<PracticalInfo>): void => {
  const infos = getPracticalInfo().map(i => i.id === id ? { ...i, ...updatedInfo } : i);
  localStorage.setItem(KEYS.PRACTICAL_INFO, JSON.stringify(infos));
};

export const deletePracticalInfo = (id: string): void => {
  const infos = getPracticalInfo().filter(i => i.id !== id);
  localStorage.setItem(KEYS.PRACTICAL_INFO, JSON.stringify(infos));
};

// --- DOCUMENTS ---
export const getDocuments = (): MedicalDocument[] => {
  const data = localStorage.getItem(KEYS.DOCUMENTS);
  if (data) return JSON.parse(data);
  localStorage.setItem(KEYS.DOCUMENTS, JSON.stringify(DEFAULT_DOCUMENTS));
  return DEFAULT_DOCUMENTS;
};

export const addDocument = (doc: Omit<MedicalDocument, 'id'>): MedicalDocument => {
  const docs = getDocuments();
  const newDoc: MedicalDocument = { ...doc, id: generateId() };
  docs.push(newDoc);
  localStorage.setItem(KEYS.DOCUMENTS, JSON.stringify(docs));
  return newDoc;
};

export const updateDocument = (id: string, updatedDoc: Partial<MedicalDocument>): void => {
  const docs = getDocuments().map(d => d.id === id ? { ...d, ...updatedDoc } : d);
  localStorage.setItem(KEYS.DOCUMENTS, JSON.stringify(docs));
};

export const deleteDocument = (id: string): void => {
  const docs = getDocuments().filter(d => d.id !== id);
  localStorage.setItem(KEYS.DOCUMENTS, JSON.stringify(docs));
};

// --- RULES ---
export const getRules = (): CenterRule[] => {
  const data = localStorage.getItem(KEYS.RULES);
  if (data) return JSON.parse(data);
  localStorage.setItem(KEYS.RULES, JSON.stringify(DEFAULT_RULES));
  return DEFAULT_RULES;
};

export const addRule = (rule: Omit<CenterRule, 'id'>): CenterRule => {
  const rules = getRules();
  const newRule: CenterRule = { ...rule, id: generateId() };
  rules.push(newRule);
  localStorage.setItem(KEYS.RULES, JSON.stringify(rules));
  return newRule;
};

export const updateRule = (id: string, updatedRule: Partial<CenterRule>): void => {
  const rules = getRules().map(r => r.id === id ? { ...r, ...updatedRule } : r);
  localStorage.setItem(KEYS.RULES, JSON.stringify(rules));
};

export const deleteRule = (id: string): void => {
  const rules = getRules().filter(r => r.id !== id);
  localStorage.setItem(KEYS.RULES, JSON.stringify(rules));
};

// --- EXCEPTIONAL SCHEDULES ---
export const getExceptionalSchedules = (): ExceptionalSchedule[] => {
  const data = localStorage.getItem(KEYS.EXCEPTIONAL_SCHEDULES);
  if (data) return JSON.parse(data);
  localStorage.setItem(KEYS.EXCEPTIONAL_SCHEDULES, JSON.stringify(DEFAULT_EXCEPTIONS));
  return DEFAULT_EXCEPTIONS;
};

export const addExceptionalSchedule = (exc: Omit<ExceptionalSchedule, 'id'>): ExceptionalSchedule => {
  const schedules = getExceptionalSchedules();
  const newExc = { ...exc, id: generateId() };
  schedules.push(newExc);
  localStorage.setItem(KEYS.EXCEPTIONAL_SCHEDULES, JSON.stringify(schedules));
  return newExc;
};

export const updateExceptionalSchedule = (id: string, updatedExc: Partial<ExceptionalSchedule>): void => {
  const schedules = getExceptionalSchedules().map(s => s.id === id ? { ...s, ...updatedExc } : s);
  localStorage.setItem(KEYS.EXCEPTIONAL_SCHEDULES, JSON.stringify(schedules));
};

export const deleteExceptionalSchedule = (id: string): void => {
  const schedules = getExceptionalSchedules().filter(s => s.id !== id);
  localStorage.setItem(KEYS.EXCEPTIONAL_SCHEDULES, JSON.stringify(schedules));
};

// --- MAP ---
export const getCenterMap = (): CenterMap | null => {
  const data = localStorage.getItem(KEYS.MAP);
  if (data) {
    if (data === 'null') return null;
    try {
      return JSON.parse(data);
    } catch (e) {
      return null;
    }
  }
  localStorage.setItem(KEYS.MAP, JSON.stringify(DEFAULT_MAP));
  return DEFAULT_MAP;
};

export const saveCenterMap = (mapData: CenterMap | null): void => {
  if (mapData === null) {
    localStorage.setItem(KEYS.MAP, 'null');
  } else {
    localStorage.setItem(KEYS.MAP, JSON.stringify(mapData));
  }
};

export const deleteCenterMap = (): void => {
  localStorage.setItem(KEYS.MAP, 'null');
};

// --- PIN & SCHEDULE ---
export const verifyPin = (inputPin: string): boolean => {
  const storedPin = localStorage.getItem(KEYS.PIN) || '0000';
  return storedPin === inputPin;
};

export const setPin = (newPin: string): void => {
  localStorage.setItem(KEYS.PIN, newPin);
};

export const getWeeklySchedule = (): WeeklySchedule => {
  const data = localStorage.getItem(KEYS.WEEKLY_SCHEDULE);
  if (data) return JSON.parse(data);
  const defaultDay: DaySchedule = { isOpen: true, openTime: '08:00', closeTime: '19:00', hasPause: false, pauseStart: '12:00', pauseEnd: '14:00' };
  const schedule: WeeklySchedule = [
    { ...defaultDay, isOpen: false },
    { ...defaultDay }, { ...defaultDay }, { ...defaultDay }, { ...defaultDay }, { ...defaultDay },
    { ...defaultDay, closeTime: '13:00' }
  ];
  return schedule;
};

export const saveWeeklySchedule = (schedule: WeeklySchedule): void => {
  localStorage.setItem(KEYS.WEEKLY_SCHEDULE, JSON.stringify(schedule));
};
