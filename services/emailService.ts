
import { AppointmentData, Doctor } from '../types';

interface EmailPayload {
  from: string;
  to: string;
  subject: string;
  body: string;
}

export const emailService = {
  async sendEmail(payload: EmailPayload): Promise<boolean> {
    // Simulation pour borne interactive
    console.log(`%c📧 ENVOI D'EMAIL AUTOMATIQUE`, 'background: #059669; color: white; padding: 4px; border-radius: 4px;');
    console.log(`De: ${payload.from}`);
    console.log(`À: ${payload.to}`);
    console.log(`Sujet: ${payload.subject}`);
    console.log(`Message: \n${payload.body}`);
    return true;
  },

  async notifyDoctor(centerEmail: string, doctor: Doctor, appt: AppointmentData): Promise<boolean> {
    const from = `Centre médical <${centerEmail || 'contact@centremedical.fr'}>`;
    const to = doctor.email;
    const subject = "Nouveau rendez-vous patient";
    const body = `Bonjour,

Un nouveau rendez-vous vient d’être enregistré.

Patient :
${appt.civility} ${appt.lastName} ${appt.firstName}

Motif :
${appt.reason}

Date et heure :
${appt.date} à ${appt.time.replace(':', 'h')}

Centre médical`;

    return this.sendEmail({ from, to, subject, body });
  }
};
