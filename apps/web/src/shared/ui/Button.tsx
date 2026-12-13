import React from 'react';
import styles from './Button.module.css';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  children: React.ReactNode;
}

/** Button look for links, so a link never has to wrap a <button>. */
export function buttonClassName(variant: Variant = 'primary', size: Size = 'md', className = '') {
  return `${styles.button} ${styles[variant]} ${styles[size]} ${className}`.trim();
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className = '', variant = 'primary', size = 'md', children, ...props }, ref) => {
    return (
      <button ref={ref} className={buttonClassName(variant, size, className)} {...props}>
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
