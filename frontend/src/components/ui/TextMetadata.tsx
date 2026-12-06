import { type ReactNode } from 'react';

export interface TextMetadataItem {
  key?: string | number;
  label: ReactNode;
  accent?: boolean;
}

export interface TextMetadataProps {
  items: (ReactNode | TextMetadataItem)[];
  separator?: 'dot' | 'slash' | 'dash';
  className?: string;
  size?: 'xs' | 'sm';
}

const SEPARATORS = {
  dot: '·',
  slash: '/',
  dash: '—',
};

/**
 * TextMetadata
 * Enforces Zero-Pill Discipline (§1.A of Frontend Design Constitution):
 * Renders metadata (categories, timestamps, status labels, file formats)
 * as clean, unboxed text with quiet typographic separators instead of pill badges.
 */
export function TextMetadata({
  items,
  separator = 'dot',
  className = '',
  size = 'xs',
}: TextMetadataProps) {
  const textSize = size === 'xs' ? 'text-xs' : 'text-sm';
  const sepChar = SEPARATORS[separator];

  const validItems = items.filter(Boolean);

  return (
    <div
      className={`flex flex-wrap items-center gap-2 font-medium text-[var(--text-secondary)] ${textSize} ${className}`}
    >
      {validItems.map((item, index) => {
        const isObject = typeof item === 'object' && item !== null && 'label' in item;
        const content = isObject ? (item as TextMetadataItem).label : item;
        const isAccent = isObject ? (item as TextMetadataItem).accent : false;
        const itemKey = isObject && (item as TextMetadataItem).key ? (item as TextMetadataItem).key : index;

        return (
          <span key={itemKey} className="inline-flex items-center gap-2">
            <span className={isAccent ? 'font-semibold text-[var(--accent-primary)]' : ''}>
              {content}
            </span>
            {index < validItems.length - 1 && (
              <span aria-hidden="true" className="text-[var(--text-muted)] opacity-60">
                {sepChar}
              </span>
            )}
          </span>
        );
      })}
    </div>
  );
}
