import { type ReactNode } from 'react';

export interface SegmentOption<T extends string = string> {
  id: T;
  label: string;
  count?: number;
  icon?: ReactNode;
}

export interface SegmentedControlProps<T extends string = string> {
  options: SegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  size?: 'sm' | 'md';
}

export function SegmentedControl<T extends string = string>({
  options,
  value,
  onChange,
  className = '',
  size = 'md',
}: SegmentedControlProps<T>) {
  const isSm = size === 'sm';

  return (
    <div
      role="tablist"
      aria-label="Filter Options"
      className={`inline-flex items-center gap-1 rounded-[var(--radius-md)] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1 ${className}`}
    >
      {options.map((option) => {
        const isSelected = option.id === value;
        return (
          <button
            key={option.id}
            role="tab"
            type="button"
            aria-selected={isSelected}
            onClick={() => onChange(option.id)}
            className={`inline-flex min-h-[34px] items-center gap-2 whitespace-nowrap rounded-[var(--radius-sm)] font-medium transition-all duration-150 cursor-pointer select-none ${
              isSm ? 'px-2.5 py-1 text-xs' : 'px-3.5 py-1.5 text-xs sm:text-sm'
            } ${
              isSelected
                ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)] font-semibold shadow-xs border border-[var(--border-subtle)]'
                : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]'
            }`}
          >
            {option.icon}
            <span>{option.label}</span>
            {typeof option.count === 'number' && (
              <span className="font-mono-tabular text-xs text-[var(--text-muted)]">
                ({option.count})
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
