'use client';

import { useState, type ChangeEvent, type FormEvent } from 'react';
import Link from 'next/link';
import { ApplyError, submitApplication, type ApplicationValues } from './careersApi';
import Turnstile, { turnstileEnabled } from '@/shared/ui/Turnstile';
import styles from './Careers.module.css';

const EMPTY: ApplicationValues = {
  name: '', email: '', phone: '', location: '', experience: '', resumeUrl: '', linkedinUrl: '',
  portfolioUrl: '', message: '', website: '',
};

type Field = { name: keyof ApplicationValues; label: string; type?: string; required?: boolean; placeholder?: string;
  full?: boolean; max: number; hint?: string; autoComplete?: string };

const FIELDS: Field[] = [
  { name: 'name', label: 'Full name', required: true, full: true, max: 100, autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', required: true, max: 254, autoComplete: 'email' },
  { name: 'phone', label: 'Phone', type: 'tel', required: true, max: 30, placeholder: '+91 98765 43210', autoComplete: 'tel' },
  { name: 'location', label: 'Current location', max: 100, autoComplete: 'address-level2' },
  { name: 'experience', label: 'Years of experience', max: 60, placeholder: 'e.g. 2 years' },
  {
    name: 'resumeUrl', label: 'Resume link', type: 'url', required: true, full: true, max: 1000, placeholder: 'https://',
    hint: 'Share a view link to your resume (Google Drive, Dropbox or OneDrive). Please set it so anyone with the link can view.',
  },
  { name: 'linkedinUrl', label: 'LinkedIn', type: 'url', max: 500, placeholder: 'https://linkedin.com/in/...' },
  { name: 'portfolioUrl', label: 'Portfolio or GitHub', type: 'url', max: 500, placeholder: 'https://' },
];

/** Application form on /careers/[slug]. Layout follows the reference form; colors come from theme tokens. */
export default function ApplyForm({ roleSlug, roleTitle }: { roleSlug: string; roleTitle: string }) {
  const [values, setValues] = useState<ApplicationValues>(EMPTY);
  const [fields, setFields] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [token, setToken] = useState('');
  const [captchaKey, setCaptchaKey] = useState(0);

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setValues((v) => ({ ...v, [name]: value }));
    setFields((f) => ({ ...f, [name]: '' }));
  };

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError('');
    if (turnstileEnabled && !token) { setError('Please complete the security check.'); return; }
    setSending(true);
    try {
      await submitApplication(roleSlug, values, token);
      setSent(true);
      setValues(EMPTY);
      setFields({});
    } catch (err) {
      const apiErr = err instanceof ApplyError ? err : new ApplyError('Something went wrong. Please try again.');
      setError(apiErr.message);
      setFields(apiErr.fields);
    } finally {
      setSending(false);
      setToken('');
      setCaptchaKey((k) => k + 1);
    }
  }

  if (sent) {
    return (
      <div className={styles.success} role="status">
        <span className={styles.successIcon} aria-hidden="true">✓</span>
        <h3>Application sent</h3>
        <p>Thanks for applying for {roleTitle}. We will review it and reach out by email.</p>
        <Link href="/careers" className={styles.solidButton}>See other roles</Link>
      </div>
    );
  }

  return (
    <form className={styles.form} onSubmit={onSubmit} noValidate>
      <h3 className={styles.formTitle}>Application form</h3>
      <div className={styles.formGrid}>
        {FIELDS.map((f) => (
          <label key={f.name} className={`${styles.field} ${f.full ? styles.full : ''}`}>
            <span className={styles.label}>{f.label}{f.required && <span className={styles.req} aria-hidden="true"> *</span>}</span>
            <input
              className={styles.input} name={f.name} type={f.type ?? 'text'} value={values[f.name]} onChange={onChange}
              required={f.required} maxLength={f.max} placeholder={f.placeholder} autoComplete={f.autoComplete}
              aria-invalid={!!fields[f.name]} aria-describedby={fields[f.name] ? `${f.name}-error` : undefined}
            />
            {f.hint && <span className={styles.hint}>{f.hint}</span>}
            {fields[f.name] && <span id={`${f.name}-error`} className={styles.fieldError}>{fields[f.name]}</span>}
          </label>
        ))}
        <label className={`${styles.field} ${styles.full}`}>
          <span className={styles.label}>Why this role? (optional)</span>
          <textarea className={styles.input} name="message" rows={4} maxLength={2000} value={values.message} onChange={onChange} />
          {fields.message && <span className={styles.fieldError}>{fields.message}</span>}
        </label>
        {/* Honeypot: hidden from people, bots fill it. */}
        <input className={styles.honeypot} name="website" tabIndex={-1} autoComplete="off" aria-hidden="true"
          value={values.website} onChange={onChange} />
      </div>
      <Turnstile onToken={setToken} resetKey={captchaKey} className={styles.captcha} />
      {error && <p className={styles.formError} role="alert">{error}</p>}
      <button type="submit" className={`${styles.solidButton} ${styles.submit}`} disabled={sending}>
        {sending ? 'Sending...' : 'Submit application'}
      </button>
      <p className={styles.hint}>
        We use these details only to review your application. See our <Link href="/privacy">privacy policy</Link>.
      </p>
    </form>
  );
}
