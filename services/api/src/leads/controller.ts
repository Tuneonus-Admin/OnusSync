import type { Request, Response } from 'express';
import type { LeadStore } from './store';
import type { Mailer, SendResult } from './email';
import { fieldErrors, leadSchema } from './schema';

export function createLeadHandler(store: LeadStore, mailer: Mailer) {
  return async (req: Request, res: Response) => {
    const parsed = leadSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'Please check the highlighted fields.', fields: fieldErrors(parsed.error) });
    }
    const lead = parsed.data;

    // Honeypot filled: pretend success so bots learn nothing, save nothing.
    if (lead.website) return res.status(201).json({ message: 'Thanks! We will be in touch shortly.' });

    let id: number;
    try {
      id = await store.insert(lead, { ip: req.ip ?? 'unknown', userAgent: req.get('user-agent') ?? '' });
    } catch (error) {
      console.error('Lead save failed:', error);
      return res.status(500).json({ error: 'Could not save your message. Please try again later.' });
    }

    // Lead is safe in the database. Email problems are recorded on the lead, not shown to the visitor.
    const record = async (kind: 'alert' | 'autoreply', task: Promise<SendResult>) => {
      let off = false;
      const failure = await task.then((r) => { off = r === 'off'; return null; },
        (e: unknown) => (e instanceof Error ? e.message : String(e)));
      if (failure) console.error(`Lead ${id} ${kind} email failed:`, failure);
      await store.setEmailStatus(id, kind, failure, off).catch((e) => console.error('Status update failed:', e));
    };
    await Promise.all([record('alert', mailer.sendAlert(lead, id)), record('autoreply', mailer.sendAutoReply(lead))]);

    return res.status(201).json({ message: 'Thanks! We will be in touch shortly.' });
  };
}
