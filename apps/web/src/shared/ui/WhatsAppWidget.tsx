'use client';

import Image from 'next/image';
import { useEffect, useId, useRef, useState } from 'react';
import styles from './WhatsAppWidget.module.css';

const DEFAULT_MESSAGE = 'Hi TuneOnus, I would like to know more about your services.';

const QUICK_OPTIONS = [
  'I need an AI chatbot',
  'I need a website or app',
  'I want a demo',
] as const;

type WhatsAppWidgetProps = {
  /** Business WhatsApp number with country code, digits only (no +). */
  phoneNumber: string;
};

function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M16.04 3C9.03 3 3.33 8.68 3.33 15.68c0 2.24.59 4.43 1.7 6.36L3.2 28.8l6.94-1.81a12.7 12.7 0 0 0 5.9 1.47h.01c7 0 12.7-5.68 12.7-12.68 0-3.39-1.32-6.57-3.72-8.97A12.63 12.63 0 0 0 16.04 3Zm0 23.32h-.01a10.6 10.6 0 0 1-5.39-1.47l-.39-.23-4.12 1.07 1.1-4.01-.25-.41a10.5 10.5 0 0 1-1.62-5.6c0-5.82 4.75-10.55 10.6-10.55 2.83 0 5.49 1.1 7.49 3.1a10.46 10.46 0 0 1 3.1 7.46c0 5.82-4.75 10.64-10.51 10.64Zm5.8-7.9c-.32-.16-1.88-.92-2.17-1.03-.29-.1-.5-.16-.71.16-.21.32-.82 1.03-1 1.24-.19.21-.37.24-.69.08-.32-.16-1.34-.49-2.55-1.57a9.56 9.56 0 0 1-1.77-2.19c-.18-.32-.02-.49.14-.65.14-.14.32-.37.48-.55.16-.19.21-.32.32-.53.1-.21.05-.4-.03-.55-.08-.16-.71-1.71-.98-2.34-.26-.61-.52-.53-.71-.54h-.61c-.21 0-.55.08-.84.4-.29.32-1.1 1.08-1.1 2.62 0 1.55 1.13 3.04 1.29 3.25.16.21 2.22 3.38 5.37 4.74.75.32 1.34.52 1.8.66.75.24 1.44.2 1.98.12.6-.09 1.88-.77 2.14-1.51.26-.74.26-1.38.19-1.51-.08-.13-.29-.21-.61-.37Z"
      />
    </svg>
  );
}

function CloseIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M6 6l12 12M18 6 6 18"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function SendIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path fill="currentColor" d="M3.4 20.4 21 12 3.4 3.6 3.39 10.1 15 12 3.39 13.9z" />
    </svg>
  );
}

export function WhatsAppWidget({ phoneNumber }: WhatsAppWidgetProps) {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState('');
  const toggleRef = useRef<HTMLButtonElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const dialogId = useId();
  const titleId = useId();

  useEffect(() => {
    if (!open) return;
    textareaRef.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  const toggle = () => setOpen((value) => !value);

  const close = () => {
    setOpen(false);
    toggleRef.current?.focus();
  };

  const pickOption = (option: string) => {
    setMessage(option);
    textareaRef.current?.focus();
  };

  // A plain link opens WhatsApp in every browser (window.open can be blocked in in-app browsers).
  const chatUrl = `https://wa.me/${phoneNumber}?text=${encodeURIComponent(message.trim() || DEFAULT_MESSAGE)}`;

  return (
    <div className={styles.root}>
      {open && (
        <div
          id={dialogId}
          className={styles.panel}
          role="dialog"
          aria-modal="false"
          aria-labelledby={titleId}
        >
          <div className={styles.header}>
            <span className={styles.avatar}>
              <Image src="/icon.svg" alt="" width={40} height={40} />
            </span>
            <div className={styles.headerText}>
              <p id={titleId} className={styles.title}>TuneOnus</p>
              <p className={styles.status}>We&apos;re online!</p>
            </div>
            <button
              type="button"
              className={styles.closeButton}
              onClick={close}
              aria-label="Close WhatsApp chat"
            >
              <CloseIcon className={styles.closeIcon} />
            </button>
          </div>

          <div className={styles.body}>
            <p className={styles.greeting}>
              Hi there! <span aria-hidden="true">👋</span> How can we help you today?
            </p>

            <div className={styles.options} role="group" aria-label="Quick messages">
              {QUICK_OPTIONS.map((option) => (
                <button
                  key={option}
                  type="button"
                  className={`${styles.option} ${message === option ? styles.optionActive : ''}`}
                  onClick={() => pickOption(option)}
                  aria-pressed={message === option}
                >
                  {option}
                </button>
              ))}
            </div>

            <label htmlFor={`${dialogId}-message`} className={styles.srOnly}>
              Your message
            </label>
            <textarea
              id={`${dialogId}-message`}
              ref={textareaRef}
              className={styles.textarea}
              placeholder="Type your message..."
              rows={3}
              maxLength={1000}
              value={message}
              onChange={(event) => setMessage(event.target.value)}
            />

            <a href={chatUrl} target="_blank" rel="noopener noreferrer" className={styles.sendButton}>
              Chat on WhatsApp
              <SendIcon className={styles.sendIcon} />
            </a>
          </div>
        </div>
      )}

      <button
        ref={toggleRef}
        type="button"
        className={styles.toggle}
        onClick={toggle}
        aria-label={open ? 'Close WhatsApp chat' : 'Chat with TuneOnus on WhatsApp'}
        aria-expanded={open}
        aria-controls={open ? dialogId : undefined}
      >
        {open ? (
          <CloseIcon className={styles.toggleCloseIcon} />
        ) : (
          <WhatsAppIcon className={styles.toggleIcon} />
        )}
      </button>
    </div>
  );
}
