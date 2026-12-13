'use client';

import { useId } from 'react';
import styles from './ContactForm.module.css';
import { Button } from '@/shared/ui/Button';
import { siteConfig } from '@/shared/lib/site';
import { countryCodes } from './countryCodes';
import { useContactForm } from './useContactForm';
import Turnstile from '@/shared/ui/Turnstile';
import { foundUsOptions, serviceOptions, type FormSource } from './contactOptions';

// One form, used both inline on the page and inside the modal.
export default function ContactForm({ idPrefix = 'contact', source }: { idPrefix?: string; source: FormSource }) {
  const uid = useId();
  const id = (field: string) => `${idPrefix}-${uid}-${field}`;
  const { values, errors, status, formError, setField, submit, reset, setToken, captchaKey } = useContactForm(source);
  const busy = status === 'submitting';

  if (status === 'success') {
    return (
      <div className={styles.success} role="status">
        <h3>Thank you!</h3>
        <p>We received your message and sent a confirmation to your email. We&apos;ll be in touch shortly.</p>
        <Button onClick={reset} variant="outline">Send another message</Button>
      </div>
    );
  }

  const field = (name: 'name' | 'email' | 'phone' | 'service' | 'foundUs' | 'message') => ({
    id: id(name),
    className: `${styles.input} ${errors[name] ? styles.invalid : ''}`,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': errors[name] ? id(`${name}-err`) : undefined,
    disabled: busy,
  });
  const err = (name: keyof typeof errors) =>
    errors[name] ? <span className={styles.fieldError} id={id(`${name}-err`)}>{errors[name]}</span> : null;

  return (
    <form
      className={styles.form}
      noValidate
      aria-busy={busy}
      onSubmit={(e) => { e.preventDefault(); void submit(); }}
    >
      {status === 'error' && (
        <div className={styles.errorMessage} role="alert">
          {formError} <a href={`mailto:${siteConfig.email}`}>Email TuneOnus</a>
        </div>
      )}

      {/* Honeypot: hidden from people and screen readers, bots tend to fill it. */}
      <div className={styles.honeypot} aria-hidden="true">
        <label htmlFor={id('website')}>Website</label>
        <input
          id={id('website')}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) => setField('website', e.target.value)}
        />
      </div>

      <div className={styles.twoCol}>
      <div className={styles.group}>
        <label htmlFor={id('name')}>Name</label>
        <input {...field('name')} type="text" autoComplete="name" placeholder="Your name"
          value={values.name} onChange={(e) => setField('name', e.target.value)} />
        {err('name')}
      </div>

      <div className={styles.group}>
        <label htmlFor={id('email')}>Email</label>
        <input {...field('email')} type="email" autoComplete="email" placeholder="you@company.com"
          value={values.email} onChange={(e) => setField('email', e.target.value)} />
        {err('email')}
      </div>
      </div>

      <div className={styles.group}>
        <label htmlFor={id('phone')}>Phone <span className={styles.required}>(required)</span></label>
        <div className={styles.phoneRow}>
          <select
            aria-label="Country code"
            className={`${styles.input} ${styles.codeSelect}`}
            value={values.countryCode}
            disabled={busy}
            onChange={(e) => setField('countryCode', e.target.value)}
          >
            {countryCodes.map((c) => (
              <option key={c.name} value={c.code}>{c.code} {c.name}</option>
            ))}
          </select>
          <input {...field('phone')} type="tel" inputMode="tel" autoComplete="tel-national" placeholder="98765 43210"
            value={values.phone} onChange={(e) => setField('phone', e.target.value)} />
        </div>
        {err('phone')}
      </div>

      <div className={styles.twoCol}>
        <div className={styles.group}>
          <label htmlFor={id('service')}>Service you need</label>
          <select {...field('service')} value={values.service} onChange={(e) => setField('service', e.target.value)}>
            <option value="" disabled>Choose a service</option>
            {serviceOptions.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
          {err('service')}
        </div>

        <div className={styles.group}>
          <label htmlFor={id('foundUs')}>How did you find us? <span className={styles.required}>(optional)</span></label>
          <select {...field('foundUs')} value={values.foundUs} onChange={(e) => setField('foundUs', e.target.value)}>
            <option value="">Choose one</option>
            {foundUsOptions.map((o) => <option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      </div>

      <div className={styles.group}>
        <label htmlFor={id('message')}>Message</label>
        <textarea {...field('message')} rows={5}
          placeholder="What are you building, who is it for, and what support do you need?"
          value={values.message} onChange={(e) => setField('message', e.target.value)} />
        {err('message')}
      </div>

      <Turnstile onToken={setToken} resetKey={captchaKey} className={styles.captcha} />

      <Button type="submit" variant="primary" size="lg" className={styles.submit} disabled={busy}>
        {busy ? 'Sending...' : 'Send Message'}
      </Button>
    </form>
  );
}
