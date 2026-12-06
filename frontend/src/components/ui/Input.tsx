import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    label,
    helperText,
    error,
    iconLeft,
    iconRight,
    id,
    disabled = false,
    className = '',
    ...props
  },
  ref,
) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);

  return (
    <div className="flex w-full flex-col gap-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="text-xs font-semibold tracking-wide text-[var(--text-secondary)] uppercase"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {iconLeft && (
          <span className="pointer-events-none absolute left-3.5 text-[var(--text-muted)]">
            {iconLeft}
          </span>
        )}
        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          className={`w-full rounded-[var(--radius-md)] border bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)] focus:border-transparent disabled:opacity-50 disabled:cursor-not-allowed ${
            iconLeft ? 'pl-10' : ''
          } ${iconRight ? 'pr-10' : ''} ${
            error
              ? 'border-[var(--status-danger)] focus:ring-[var(--status-danger)]'
              : 'border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
          } ${className}`}
          {...props}
        />
        {iconRight && (
          <span className="absolute right-3.5 text-[var(--text-muted)]">
            {iconRight}
          </span>
        )}
      </div>
      {error ? (
        <span className="text-xs font-medium text-[var(--status-danger)]">{error}</span>
      ) : helperText ? (
        <span className="text-xs text-[var(--text-muted)]">{helperText}</span>
      ) : null}
    </div>
  );
});
