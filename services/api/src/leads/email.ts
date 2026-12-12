import { Resend } from 'resend';
import { config } from '../config';
import type { LeadInput } from './schema';

export interface Mailer {
  sendAlert(lead: LeadInput, id: number): Promise<void>;
  sendAutoReply(lead: LeadInput): Promise<void>;
}

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// Keep user text out of email headers (no line breaks).
const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ').slice(0, 100);

export function createResendMailer(): Mailer {
  const resend = new Resend(config.resendApiKey || 'missing');
  const send = async (payload: Parameters<Resend['emails']['send']>[0]) => {
    if (!config.resendApiKey) throw new Error('RESEND_API_KEY is not set');
    const { error } = await resend.emails.send(payload);
    if (error) throw new Error(error.message);
  };

  return {
    sendAlert: (lead, id) =>
      send({
        from: config.mailFrom,
        to: config.alertTo,
        replyTo: lead.email,
        subject: `New lead #${id}: ${oneLine(lead.name)}`,
        html: `<h2>New website lead #${id}</h2>
<p><b>Name:</b> ${esc(lead.name)}<br><b>Email:</b> ${esc(lead.email)}<br>
<b>Phone:</b> ${esc(lead.countryCode)} ${esc(lead.phone)}<br>
<b>Page:</b> ${esc(lead.pagePath ?? '-')}</p>
<p style="white-space:pre-wrap">${esc(lead.message)}</p>`,
      }),
    sendAutoReply: (lead) =>
      send({
        from: config.mailFrom,
        to: lead.email,
        subject: 'We got your message - TuneOnus',
        html: `<p>Hi ${esc(lead.name)},</p>
<p>Thanks for contacting TuneOnus. We received your message and will reply within one business day.</p>
<p>If it is urgent, just reply to this email.</p>
<p>- Team TuneOnus</p>`,
      }),
  };
}
