import { Resend } from 'resend';
import { config } from '../config';

export interface InvoiceMailer {
  send(m: { to: string; replyTo?: string; subject: string; html: string; fileName: string; pdf: Buffer }): Promise<void>;
}

export function createResendInvoiceMailer(): InvoiceMailer {
  const resend = new Resend(config.resendApiKey || 'missing');
  return {
    async send(m) {
      if (!config.resendApiKey) throw new Error('RESEND_API_KEY is not set');
      const { error } = await resend.emails.send({
        from: config.mailFrom, to: m.to, ...(m.replyTo ? { replyTo: m.replyTo } : {}), subject: m.subject, html: m.html,
        attachments: [{ filename: m.fileName, content: m.pdf }],
      });
      if (error) throw new Error(error.message);
    },
  };
}
