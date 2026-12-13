'use client';

import { useState } from 'react';
import { ContactError, submitLead } from './contactService';
import type { FormSource } from './contactOptions';
import { turnstileEnabled } from '@/shared/ui/Turnstile';
import { emptyValues, validate, type ContactErrors, type ContactValues } from './validation';

type Status = 'idle' | 'submitting' | 'success' | 'error';

export function useContactForm(source: FormSource) {
  const [values, setValues] = useState<ContactValues>(emptyValues);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [status, setStatus] = useState<Status>('idle');
  const [formError, setFormError] = useState('');
  const [token, setToken] = useState('');
  const [captchaKey, setCaptchaKey] = useState(0);

  const setField = (field: keyof ContactValues, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => (prev[field] ? { ...prev, [field]: undefined } : prev));
  };

  const submit = async () => {
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    if (turnstileEnabled && !token) {
      setFormError('Please complete the security check.');
      setStatus('error');
      return;
    }

    setStatus('submitting');
    setFormError('');
    try {
      await submitLead(values, window.location.pathname, source, token);
      setValues(emptyValues);
      setStatus('success');
    } catch (err) {
      if (err instanceof ContactError) {
        setErrors((prev) => ({ ...prev, ...err.fields }));
        setFormError(err.message);
      } else {
        setFormError('Unable to submit your message at this time.');
      }
      setStatus('error');
    } finally {
      // Tokens work once, so get a fresh one for the next try.
      setToken('');
      setCaptchaKey((k) => k + 1);
    }
  };

  const reset = () => {
    setStatus('idle');
    setFormError('');
  };

  return { values, errors, status, formError, setField, submit, reset, setToken, captchaKey };
}
