import { Resend } from 'resend';
import { config } from '../config';
import { alertRecipients, renderTemplate, type TemplateSource } from '../settings/emailTemplates';
import type { SendResult } from '../leads/email';
import type { ApplicationInput } from './schema';

export interface CareersMailer {
  sendApplicationAlert(a: ApplicationInput, roleTitle: string, id: number): Promise<SendResult>;
}

// Alert to the team inbox when someone applies. No email goes to the applicant.
export function createResendCareersMailer(templates: TemplateSource): CareersMailer {
  const resend = new Resend(config.resendApiKey || 'missing');
  return {
    async sendApplicationAlert(a, roleTitle, id) {
      const t = await templates.get('careers_alert');
      if (!t.enabled) return 'off';
      if (!config.resendApiKey) throw new Error('RESEND_API_KEY is not set');
      const { subject, html } = renderTemplate(t, {
        id, role: roleTitle, name: a.name, email: a.email, phone: a.phone, location: a.location, experience: a.experience,
        resume: a.resumeUrl, linkedin: a.linkedinUrl, portfolio: a.portfolioUrl, message: a.message,
      });
      const { error } = await resend.emails.send({
        from: config.mailFrom, to: alertRecipients(t, config.careersAlertTo), replyTo: a.email, subject, html,
      });
      if (error) throw new Error(error.message);
    },
  };
}
