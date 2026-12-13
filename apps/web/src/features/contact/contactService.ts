import type { ContactValues } from './validation';
import type { FormSource } from './contactOptions';

export class ContactError extends Error {
  fields: Record<string, string>;
  constructor(message: string, fields: Record<string, string> = {}) {
    super(message);
    this.fields = fields;
  }
}

export async function submitLead(values: ContactValues, pagePath: string, source: FormSource, turnstileToken = ''): Promise<void> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL;
  if (!apiUrl) throw new ContactError('Online form delivery is not configured yet.');

  let response: Response;
  try {
    response = await fetch(`${apiUrl}/api/leads`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...values, foundUs: values.foundUs || undefined, source, pagePath, turnstileToken }),
    });
  } catch {
    throw new ContactError('Could not reach the server. Please check your connection and try again.');
  }

  if (!response.ok) {
    const data = (await response.json().catch(() => ({}))) as { error?: string; fields?: Record<string, string> };
    throw new ContactError(data.error || 'Something went wrong. Please try again.', data.fields);
  }
}
