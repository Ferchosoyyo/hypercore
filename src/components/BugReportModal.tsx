import React, { useState } from 'react';
import { Bug, Check, Copy, Mail } from 'lucide-react';
import { CURRENT_VERSION } from '../data/changelog';
import { ModalDialog } from './ModalDialog';

const REPORT_EMAIL = 'saiateam99@gmail.com';

interface BugReportModalProps {
  open: boolean;
  onClose: () => void;
  contextSummary: string;
}

export const BugReportModal: React.FC<BugReportModalProps> = ({ open, onClose, contextSummary }) => {
  const [category, setCategory] = useState('Error en combate');
  const [details, setDetails] = useState('');
  const [copied, setCopied] = useState(false);

  const subject = `[HYPERCORE ${CURRENT_VERSION}] Reporte: ${category}`;
  const fullBody = [
    `Categoría: ${category}`,
    `Versión: ${CURRENT_VERSION}`,
    '',
    'Descripción del error:',
    details.trim() || '(Sin descripción adicional)',
    '',
    '--- Contexto automático ---',
    contextSummary,
  ].join('\n');

  const mailtoHref = `mailto:${REPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(fullBody)}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`Para: ${REPORT_EMAIL}\nAsunto: ${subject}\n\n${fullBody}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      /* ignore clipboard error on restricted browsers */
    }
  };

  return (
    <ModalDialog
      open={open}
      title="Reportar Error"
      onClose={onClose}
      footer={
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', justifyContent: 'flex-end', width: '100%' }}>
          <button type="button" className="btn btn-sm" onClick={handleCopy}>
            {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
            {copied ? 'Copiado' : 'Copiar reporte'}
          </button>
          <a
            id="btn-send-bug-email"
            href={mailtoHref}
            className="btn btn-gold btn-sm"
            style={{ textDecoration: 'none' }}
          >
            <Mail size={14} aria-hidden="true" /> Enviar a {REPORT_EMAIL}
          </a>
        </div>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-sand)' }}>
          Todos los reportes se envían directamente a <strong style={{ color: 'var(--gold-bright)' }}>{REPORT_EMAIL}</strong>.
        </p>

        <label className="field-label">
          Tipo de error
          <select
            className="text-input"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="Error en combate">Error en combate o puntuación</option>
            <option value="Carta o habilidad">Carta o habilidad incorrecta</option>
            <option value="Multijugador">Conexión o Multijugador</option>
            <option value="Diseño o móvil">Diseño o pantalla en teléfono</option>
            <option value="Otro">Otro problema</option>
          </select>
        </label>

        <label className="field-label">
          ¿Qué ocurrió?
          <textarea
            id="input-bug-details"
            className="text-input"
            rows={4}
            placeholder="Cuéntanos qué estabas haciendo cuando pasó el error..."
            value={details}
            onChange={(e) => setDetails(e.target.value)}
          />
        </label>

        <div className="skill-detail-box" style={{ marginBottom: 0, fontSize: '0.75rem', color: 'var(--text-ash)' }}>
          <Bug size={12} style={{ verticalAlign: 'text-bottom', marginRight: 4 }} aria-hidden="true" />
          Se adjunta automáticamente: {contextSummary}
        </div>
      </div>
    </ModalDialog>
  );
};
