
import { Doctor } from '../types';

export const SPECIALTIES = [
  "Médecine générale",
  "Ophtalmologie",
  "Cardiologie",
  "Dermatologie",
  "Pédiatrie",
  "Psychologie",
  "Endocrinologie",
  "Rhumatologie"
];

export const DOCTORS: Doctor[] = [
  { id: "1", firstName: "Jean", lastName: "Dupont", specialty: "Médecine générale", email: "jean.dupont@centremedical.fr", active: true },
  { id: "2", firstName: "Marie", lastName: "Curie", specialty: "Médecine générale", email: "marie.curie@centremedical.fr", active: true },
  { id: "3", firstName: "Pierre", lastName: "Martin", specialty: "Ophtalmologie", email: "p.martin@centremedical.fr", active: true },
  { id: "4", firstName: "Sophie", lastName: "Legrand", specialty: "Ophtalmologie", email: "s.legrand@centremedical.fr", active: true },
  { id: "5", firstName: "Alain", lastName: "Prost", specialty: "Cardiologie", email: "a.prost@centremedical.fr", active: true },
  { id: "6", firstName: "Claire", lastName: "Fontaine", specialty: "Dermatologie", email: "c.fontaine@centremedical.fr", active: true },
  { id: "7", firstName: "Luc", lastName: "Besson", specialty: "Pédiatrie", email: "l.besson@centremedical.fr", active: true },
  { id: "8", firstName: "Sigmund", lastName: "Freud", specialty: "Psychologie", email: "s.freud@centremedical.fr", active: true },
  { id: "9", firstName: "Thierry", lastName: "Henry", specialty: "Endocrinologie", email: "t.henry@centremedical.fr", active: true },
  { id: "10", firstName: "Florence", lastName: "Foresti", specialty: "Rhumatologie", email: "f.foresti@centremedical.fr", active: true }
];
