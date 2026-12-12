import { Resend } from 'resend';
import { config } from '../config';
import type { ApplicationInput } from './schema';

export interface CareersMailer {
  sendApplicationAlert(a: ApplicationInput, roleTitle: string, id: number): Promise<void>;
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const oneLine = (s: string) => s.replace(/[\r\n]+/g, ' ').slice(0, 100);

// Alert to the team inbox (LEADS_ALERT_TO) when someone applies. No email goes to the applicant.
export function createResendCareersMailer(): CareersMailer {
  const resend = new Resend(config.resendApiKey || 'missing');
  return {
    async sendApplicationAlert(a, roleTitle, id) {
      if (!config.resendApiKey) throw new Error('RESEND_API_KEY is not set');
      const link = (label: string, url: string | null | undefined) =>
        url ? `<b>${label}:</b> <a href="${esc(url)}">${esc(url)}</a><br>` : '';
      const { error } = await resend.emails.send({
        from: config.mailFrom,
        to: config.careersAlertTo,
        replyTo: a.email,
        subject: `New application #${id}: ${oneLine(a.name)} for ${oneLine(roleTitle)}`,
        html: `<h2>New job application #${id}</h2>
<p><b>Role:</b> ${esc(roleTitle)}<br><b>Name:</b> ${esc(a.name)}<br><b>Email:</b> ${esc(a.email)}<br>
<b>Phone:</b> ${esc(a.phone)}<br><b>Location:</b> ${esc(a.location ?? '-')}<br><b>Experience:</b> ${esc(a.experience ?? '-')}<br>
${link('Resume', a.resumeUrl)}${link('LinkedIn', a.linkedinUrl)}${link('Portfolio', a.portfolioUrl)}</p>
<p style="white-space:pre-wrap">${esc(a.message ?? '')}</p>`,
      });
      if (error) throw new Error(error.message);
    },
  };
}
