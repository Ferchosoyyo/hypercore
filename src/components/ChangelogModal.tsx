import React from 'react';
import { CHANGELOG_HISTORY } from '../data/changelog';
import { ModalDialog } from './ModalDialog';

interface ChangelogModalProps {
  open: boolean;
  onClose: () => void;
}

/**
 * Displays the update registry in the exact required order:
 * NOVEDADES -> HYPERCORE BETA V.0.2.1 -> CAMBIOS -> detailed public list,
 * with the newest update at the top and all older updates scrollable below.
 */
export const ChangelogModal: React.FC<ChangelogModalProps> = ({ open, onClose }) => {
  return (
    <ModalDialog
      open={open}
      title="NOVEDADES"
      onClose={onClose}
      footer={
        <button id="btn-close-changelog" type="button" className="btn btn-gold" onClick={onClose}>
          Cerrar y Entrar a Hypercore
        </button>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
        {CHANGELOG_HISTORY.map((release, idx) => (
          <article
            key={release.version}
            className="skill-detail-box"
            style={{
              marginBottom: 0,
              padding: '1rem 1.1rem',
              borderColor: idx === 0 ? 'var(--gold-bright)' : 'var(--bronze-trim)',
              background: idx === 0 ? 'hsl(33 22% 12%)' : 'hsl(28 12% 9%)',
            }}
          >
            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.4rem',
                marginBottom: '0.25rem',
              }}
            >
              <span
                style={{
                  fontSize: '0.74rem',
                  fontWeight: 800,
                  letterSpacing: '0.12em',
                  color: idx === 0 ? 'var(--gold-bright)' : 'var(--text-ash)',
                  textTransform: 'uppercase',
                }}
              >
                {idx === 0 ? 'NOVEDADES' : 'VERSIÓN ANTERIOR'}
              </span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-ash)' }}>{release.date}</span>
            </div>

            <h2
              style={{
                fontSize: idx === 0 ? '1.28rem' : '1.05rem',
                color: idx === 0 ? 'var(--gold-bright)' : 'var(--text-ivory)',
                margin: '0 0 0.55rem',
              }}
            >
              {release.version}
            </h2>

            <div
              style={{
                fontSize: '0.8rem',
                fontWeight: 800,
                letterSpacing: '0.1em',
                color: 'var(--gold-primary)',
                marginBottom: '0.45rem',
              }}
            >
              CAMBIOS
            </div>

            <ul
              style={{
                margin: 0,
                paddingLeft: '1.2rem',
                display: 'flex',
                flexDirection: 'column',
                gap: '0.45rem',
                fontSize: '0.88rem',
                color: 'var(--text-sand)',
                lineHeight: 1.5,
              }}
            >
              {release.changes.map((item, cIdx) => (
                <li key={cIdx}>{item}</li>
              ))}
            </ul>
          </article>
        ))}
      </div>
    </ModalDialog>
  );
};
