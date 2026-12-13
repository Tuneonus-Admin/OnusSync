'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import styles from './ContactModal.module.css';
import ContactForm from './ContactForm';

const ModalContext = createContext<{ open: () => void } | null>(null);

export function useContactModal() {
  const ctx = useContext(ModalContext);
  if (!ctx) throw new Error('useContactModal must be used inside ContactModalProvider');
  return ctx;
}

export function ContactModalProvider({ children }: { children: React.ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const open = useCallback(() => setIsOpen(true), []);
  const value = useMemo(() => ({ open }), [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) dialog.showModal();
    if (!isOpen && dialog.open) dialog.close();
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);

  return (
    <ModalContext.Provider value={value}>
      {children}
      <dialog
        ref={dialogRef}
        className={styles.dialog}
        aria-labelledby="contact-modal-title"
        onClose={() => setIsOpen(false)}
        onClick={(e) => { if (e.target === dialogRef.current) setIsOpen(false); }}
      >
        {/* Mounted only while open so each opening starts with a fresh form. */}
        {isOpen && (
          <div className={styles.panel}>
            <button type="button" className={styles.close} aria-label="Close" onClick={() => setIsOpen(false)}>×</button>
            <aside className={styles.info}>
              <h3>What happens next</h3>
              <p className={styles.sub}>No full specification needed. A short outline is enough to begin.</p>
              <ol className={styles.steps}>
                <li><span>01</span>Tell us about your product goal and users</li>
                <li><span>02</span>We set up a quick, no-pressure call</li>
                <li><span>03</span>You receive a clear plan and quote</li>
              </ol>
            </aside>
            <div className={styles.formPane}>
              <h2 id="contact-modal-title">Discuss Your Project</h2>
              <p className={styles.sub}>Tell us what you are building. We reply within one business day.</p>
              <ContactForm idPrefix="modal" source="contact-modal" />
            </div>
          </div>
        )}
      </dialog>
    </ModalContext.Provider>
  );
}
