import { assetUrl } from '../assetUrl';
import React from 'react';
import type { CoreType } from '../types/game';

export const CORE_LABELS: Record<CoreType, string> = {
  ataque: 'Ataque',
  defensa: 'Defensa',
  inteligencia: 'Inteligencia',
  velocidad: 'Velocidad',
  multicore: 'Multicore',
};

/** Official physical card color names so labels & icons always match 100% */
export const CORE_COLOR_NAMES: Record<CoreType, string> = {
  ataque: 'Rojo (Ataque)',
  defensa: 'Verde (Defensa)',
  inteligencia: 'Amarillo (Inteligencia)',
  velocidad: 'Azul (Velocidad)',
  multicore: 'Morado (Multicore)',
};

export const CORE_SHORT_TAGS: Record<CoreType, string> = {
  ataque: 'ROJO',
  defensa: 'VERDE',
  inteligencia: 'AMAR.',
  velocidad: 'AZUL',
  multicore: 'MORADO',
};

export const CORE_IMAGES: Record<CoreType, string> = {
  ataque: assetUrl('/cards/cores/ataque.webp'),
  defensa: assetUrl('/cards/cores/defensa.webp'),
  inteligencia: assetUrl('/cards/cores/inteligencia.webp'),
  velocidad: assetUrl('/cards/cores/velocidad.webp'),
  multicore: assetUrl('/cards/cores/multicore.webp'),
};

export const CoreGlyph: React.FC<{ type: CoreType; size?: number }> = ({ type, size = 14 }) => {
  switch (type) {
    case 'ataque':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M12.5 2C13 6.2 10 8.4 10 11.4c0 1.7 1.2 2.9 2.6 2.9 1.9 0 2.9-1.8 2.6-3.9 2.6 1.7 4.3 4.5 4.3 7.3 0 3.7-3.1 6.3-7.5 6.3S4.5 21.3 4.5 17c0-4.1 3-7.3 5.2-9.6-.2 1.8.6 2.8 1.5 2.8.8 0 1.5-.8 1.3-8.2z" />
        </svg>
      );
    case 'defensa':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M20.5 3.5C12.2 3.8 6 7.8 4.6 14.5c-.3 1.5 0 2.9.6 4.1L3.3 20.5l1.4 1.4 2.1-2.1c1.3.5 2.8.7 4.4.4 6.5-1.3 9.1-7.8 9.3-16.7zm-12 12.9 7.8-7.8 1.2 1.2-7.8 7.8-1.2-1.2z" />
        </svg>
      );
    case 'inteligencia':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.2" aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" />
        </svg>
      );
    case 'velocidad':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M14.5 2 5 13.5h5.8L9.2 22 19 10.2h-5.8L14.5 2z" />
        </svg>
      );
    case 'multicore':
      return (
        <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
          <polygon points="12,2.5 20.5,7.4 20.5,16.6 12,21.5 3.5,16.6 3.5,7.4" />
          <polyline points="3.5,7.4 12,12.3 20.5,7.4" />
          <line x1="12" y1="12.3" x2="12" y2="21.5" />
        </svg>
      );
  }
};

export const CoreBadge: React.FC<{ type: CoreType; showLabel?: boolean }> = ({ type, showLabel = false }) => {
  return (
    <span
      className={`core-dot ${type}`}
      title={CORE_COLOR_NAMES[type]}
      style={showLabel ? { inlineSize: 'auto', padding: '0 0.42rem', gap: '0.25rem' } : undefined}
    >
      <CoreGlyph type={type} size={12} />
      {showLabel && <span>{CORE_LABELS[type]}</span>}
    </span>
  );
};

export function renderTextWithCoreIcons(text: string): React.ReactNode {
  const parts = text.split(/(\[(?:ataque|defensa|inteligencia|velocidad|multicore)\])/gi);
  return parts.map((part, idx) => {
    const m = part.match(/^\[(ataque|defensa|inteligencia|velocidad|multicore)\]$/i);
    if (m) {
      const cType = m[1].toLowerCase() as CoreType;
      return (
        <span key={idx} style={{ display: 'inline-flex', verticalAlign: 'middle', margin: '0 2px' }}>
          <CoreBadge type={cType} />
        </span>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}
