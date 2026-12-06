import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  iconRight?: ReactNode;
  isLoading?: boolean;
  fullWidth?: boolean;
}

const VARIANT_STYLES: Record<ButtonVariant, string> = {
  primary:
    'bg-[var(--accent-primary)] text-[var(--text-on-accent)] font-semibold shadow-sm hover:bg-[var(--accent-primary-hover)] active:scale-[0.98]',
  secondary:
    'bg-transparent text-[var(--accent-secondary)] border border-[var(--border-champagne)] hover:bg-[var(--accent-secondary)]/10 hover:border-[var(--accent-secondary)] active:scale-[0.98]',
  ghost:
    'bg-transparent text-[var(--text-secondary)] border border-[var(--border-hairline)] hover:text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)] active:scale-[0.98]',
  danger:
    'bg-[var(--status-danger-bg)] text-[var(--status-danger)] border border-[var(--status-danger)]/40 hover:bg-[var(--status-danger)] hover:text-white active:scale-[0.98]',
};

const SIZE_STYLES: Record<ButtonSize, string> = {
  sm: 'min-h-[36px] px-3.5 py-1.5 text-xs rounded-[var(--radius-sm)]',
  md: 'min-h-[42px] px-4 py-2 text-sm rounded-[var(--radius-md)]',
  lg: 'min-h-[48px] px-6 py-2.5 text-base rounded-[var(--radius-lg)]',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    variant = 'primary',
    size = 'md',
    icon,
    iconRight,
    isLoading = false,
    fullWidth = false,
    disabled = false,
    children,
    className = '',
    ...props
  },
  ref,
) {
  const baseClasses =
    'inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed select-none';

  return (
    <button
      ref={ref}
      disabled={disabled || isLoading}
      className={`${baseClasses} ${VARIANT_STYLES[variant]} ${SIZE_STYLES[size]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {isLoading ? (
        <svg
          className="h-4 w-4 animate-spin text-current"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="3"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          />
        </svg>
      ) : (
        icon
      )}
      <span>{children}</span>
      {!isLoading && iconRight}
    </button>
  );
});
