import { Resend } from 'resend';
import { config } from '../config';
import { alertRecipients, renderTemplate, type TemplateSource } from '../settings/emailTemplates';
import type { LeadInput } from './schema';

// 'off' = the email is turned off in the dashboard (Settings > Email), so nothing was sent.
export type SendResult = void | 'off';

export interface Mailer {
  sendAlert(lead: LeadInput, id: number): Promise<SendResult>;
  sendAutoReply(lead: LeadInput): Promise<SendResult>;
}

export function createResendMailer(templates: TemplateSource): Mailer {
  const resend = new Resend(config.resendApiKey || 'missing');
  const send = async (payload: Parameters<Resend['emails']['send']>[0]) => {
    if (!config.resendApiKey) throw new Error('RESEND_API_KEY is not set');
    const { error } = await resend.emails.send(payload);
    if (error) throw new Error(error.message);
  };
  const vars = (lead: LeadInput, id?: number) => ({
    id, name: lead.name, email: lead.email, phone: `${lead.countryCode} ${lead.phone}`, message: lead.message, page: lead.pagePath,
    service: lead.service || '-', found_us: lead.foundUs || '-',
  });

  return {
    async sendAlert(lead, id) {
      const t = await templates.get('lead_alert');
      if (!t.enabled) return 'off';
      const { subject, html } = renderTemplate(t, vars(lead, id));
      await send({ from: config.mailFrom, to: alertRecipients(t, config.alertTo), replyTo: lead.email, subject, html });
    },
    async sendAutoReply(lead) {
      const t = await templates.get('lead_autoreply');
      if (!t.enabled) return 'off';
      const { subject, html } = renderTemplate(t, vars(lead));
      await send({ from: config.mailFrom, to: lead.email, subject, html });
    },
  };
}
