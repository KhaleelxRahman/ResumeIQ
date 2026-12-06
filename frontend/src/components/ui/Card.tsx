import { type HTMLAttributes, type ReactNode } from 'react';

export type CardVariant = 'surface' | 'elevated' | 'glass' | 'subtle';

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  variant?: CardVariant;
  interactive?: boolean;
  children: ReactNode;
}

const VARIANT_STYLES: Record<CardVariant, string> = {
  surface: 'bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-[var(--shadow-sm)]',
  elevated: 'bg-[var(--bg-elevated)] border border-[var(--border-subtle)] shadow-[var(--shadow-card)]',
  glass: 'bg-[var(--bg-glass)] backdrop-blur-md border border-[var(--border-hairline)] shadow-[var(--shadow-card)]',
  subtle: 'bg-[var(--surface-powder-soft)] border border-[var(--border-hairline)]',
};

export function Card({
  variant = 'surface',
  interactive = false,
  children,
  className = '',
  ...props
}: CardProps) {
  const interactiveStyles = interactive
    ? 'transition-all duration-180 hover:border-[var(--border-subtle)] hover:-translate-y-0.5 hover:shadow-[var(--shadow-card)] cursor-pointer'
    : '';

  return (
    <div
      className={`rounded-[var(--radius-lg)] p-5 sm:p-6 ${VARIANT_STYLES[variant]} ${interactiveStyles} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
