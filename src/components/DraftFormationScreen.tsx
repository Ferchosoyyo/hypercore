import React, { useState } from 'react';
import { CheckCircle2, Flame, Search, Shield, Shuffle, Swords, Trash2, Wand2 } from 'lucide-react';
import { CHAMPIONS_BY_ID } from '../data/catalog';
import type { PlayerMatchState } from '../types/game';
import type { InspectTarget } from './CardInspectModal';

interface DraftFormationScreenProps {
  me: PlayerMatchState;
  opponent: PlayerMatchState;
  extended10v10?: boolean;
  onSubmitFormation: (frontIds: string[], backIds: string[]) => void;
  onInspect: (target: InspectTarget) => void;
}

export const DraftFormationScreen: React.FC<DraftFormationScreenProps> = ({
  me,
  opponent,
  extended10v10 = false,
  onSubmitFormation,
  onInspect,
}) => {
  const teamSize = extended10v10 ? 10 : 5;
  const defaultFrontCount = extended10v10 ? 5 : 3;

  const [frontIds, setFrontIds] = useState<string[]>([]);
  const [backIds, setBackIds] = useState<string[]>([]);

  const totalSelected = frontIds.length + backIds.length;
  const isValid = frontIds.length >= 1 && backIds.length >= 1 && totalSelected === teamSize;

  const assignRow = (champId: string, row: 'front' | 'back') => {
    if (me.formationReady) return;
    const inFront = frontIds.includes(champId);
    const inBack = backIds.includes(champId);

    if (row === 'front' && inFront) {
      setFrontIds(frontIds.filter((id) => id !== champId));
      return;
    }
    if (row === 'back' && inBack) {
      setBackIds(backIds.filter((id) => id !== champId));
      return;
    }
    if (inFront && row === 'back') {
      setFrontIds(frontIds.filter((id) => id !== champId));
      setBackIds([...backIds, champId]);
      return;
    }
    if (inBack && row === 'front') {
      setBackIds(backIds.filter((id) => id !== champId));
      setFrontIds([...frontIds, champId]);
      return;
    }

    if (totalSelected >= teamSize) return;
    if (row === 'front') setFrontIds([...frontIds, champId]);
    else setBackIds([...backIds, champId]);
  };

  const handleAutoPick = () => {
    if (me.formationReady) return;
    const top = me.dealtChampionIds.slice(0, teamSize);
    setFrontIds(top.slice(0, defaultFrontCount));
    setBackIds(top.slice(defaultFrontCount, teamSize));
  };

  const handleRandomPick = () => {
    if (me.formationReady) return;
    const pool = [...me.dealtChampionIds];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    const picked = pool.slice(0, teamSize);
    setFrontIds(picked.slice(0, defaultFrontCount));
    setBackIds(picked.slice(defaultFrontCount, teamSize));
  };

  const renderMedallionChip = (cid: string, row: 'front' | 'back') => {
    const ch = CHAMPIONS_BY_ID[cid];
    if (!ch) return null;
    return (
      <button
        key={cid}
        type="button"
        className={`draft-medallion-item ${row}`}
        onClick={() => assignRow(cid, row)}
        disabled={me.formationReady}
        title={`Quitar a ${ch.name} de ${row === 'front' ? 'Frontal' : 'Retaguardia'}`}
      >
        <span className="medallion-avatar">
          <img src={ch.image} alt={ch.name} />
        </span>
        <span className="draft-medallion-name">{ch.name}</span>
        <span className="draft-medallion-stats">
          {ch.baseAttack}🔥 · {ch.baseDefense}🍃
        </span>
      </button>
    );
  };

  return (
    <main className="draft-screen">
      <section className="stone-plate" style={{ padding: '0.85rem 1rem' }}>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            justifyContent: 'space-between',
            alignItems: 'center',
            gap: '0.65rem',
          }}
        >
          <div>
            <h1 style={{ fontSize: 'clamp(1.05rem, 0.9rem + 0.8vw, 1.35rem)', color: 'var(--gold-bright)' }}>
              Arma tu Formación de {teamSize} Campeones ({totalSelected}/{teamSize})
            </h1>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.83rem', color: 'var(--text-sand)' }}>
              Asigna tus campeones entre <strong>Fila Frontal</strong> (combate primero, mín. 1) y{' '}
              <strong>Retaguardia</strong> (reserva estratégica, mín. 1).
            </p>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            <span className={`badge-chip ${opponent.formationReady ? 'online' : ''}`}>
              {opponent.formationReady ? `✓ ${opponent.name} listo` : `◌ ${opponent.name} armando equipo...`}
            </span>
            {!me.formationReady && (
              <>
                <button type="button" className="btn btn-sm" onClick={handleAutoPick}>
                  <Wand2 size={14} aria-hidden="true" /> Auto {defaultFrontCount}+{teamSize - defaultFrontCount}
                </button>
                <button
                  id="btn-random-pick"
                  type="button"
                  className="btn btn-sm btn-gold"
                  onClick={handleRandomPick}
                >
                  <Shuffle size={14} aria-hidden="true" /> Elegir {teamSize} al azar
                </button>
                {totalSelected > 0 && (
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => {
                      setFrontIds([]);
                      setBackIds([]);
                    }}
                  >
                    <Trash2 size={14} aria-hidden="true" /> Limpiar
                  </button>
                )}
                <button
                  id="btn-confirm-formation"
                  type="button"
                  className="btn btn-gold"
                  disabled={!isValid}
                  onClick={() => onSubmitFormation(frontIds, backIds)}
                >
                  <CheckCircle2 size={16} aria-hidden="true" /> Confirmar Formación
                </button>
              </>
            )}
          </div>
        </div>

        {/* Medallion Formation Stage */}
        <div className="formation-preview-bar" style={{ padding: '0.75rem 0 0' }}>
          <div className="formation-zone-box">
            <div className="formation-zone-title">
              <span>
                <Swords size={14} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} aria-hidden="true" />
                FILA FRONTAL (Vanguardia)
              </span>
              <span>{frontIds.length} campeón(es)</span>
            </div>
            <div className="medallion-draft-row">
              {frontIds.length === 0 && (
                <span style={{ fontSize: '0.78rem', color: 'var(--text-ash)' }}>
                  Elige al menos 1 campeón para la vanguardia
                </span>
              )}
              {frontIds.map((id) => renderMedallionChip(id, 'front'))}
            </div>
          </div>

          <div className="formation-zone-box">
            <div className="formation-zone-title">
              <span>
                <Shield size={14} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} aria-hidden="true" />
                RETAGUARDIA (Reserva)
              </span>
              <span>{backIds.length} campeón(es)</span>
            </div>
            <div className="medallion-draft-row">
              {backIds.length === 0 && (
                <span style={{ fontSize: '0.78rem', color: 'var(--text-ash)' }}>
                  Elige al menos 1 campeón para la retaguardia
                </span>
              )}
              {backIds.map((id) => renderMedallionChip(id, 'back'))}
            </div>
          </div>
        </div>
      </section>

      {/* Dealt Champions Pool */}
      <section className="stone-plate draft-grid">
        {me.dealtChampionIds.map((cid) => {
          const card = CHAMPIONS_BY_ID[cid];
          if (!card) return null;
          const inFront = frontIds.includes(cid);
          const inBack = backIds.includes(cid);
          const selected = inFront || inBack;

          return (
            <div key={cid} className="draft-card-unit">
              <div
                className={`card-frame interactive ${selected ? 'selected' : ''}`}
                onClick={() => {
                  if (!selected && totalSelected < teamSize) {
                    assignRow(cid, frontIds.length < defaultFrontCount ? 'front' : 'back');
                  } else {
                    onInspect({ kind: 'campeon', card });
                  }
                }}
              >
                <img src={card.image} alt={card.name} />
                <button
                  type="button"
                  className="card-zoom-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    onInspect({ kind: 'campeon', card });
                  }}
                  aria-label={`Inspeccionar ${card.name}`}
                >
                  <Search size={12} aria-hidden="true" />
                </button>
                <span className="card-tag-overlay">
                  {inFront ? '⚔️ FRONTAL' : inBack ? '🛡️ RETAGUARDIA' : card.name}
                </span>
              </div>

              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '0.73rem',
                  padding: '0 2px',
                  color: 'var(--text-sand)',
                }}
              >
                <span>
                  <Flame size={11} color="var(--core-ataque)" style={{ verticalAlign: 'middle' }} /> {card.baseAttack}
                </span>
                <span>
                  <Shield size={11} color="var(--core-defensa)" style={{ verticalAlign: 'middle' }} /> {card.baseDefense}
                </span>
              </div>

              <div className="draft-row-actions">
                <button
                  type="button"
                  className={`btn btn-sm ${inFront ? 'btn-gold' : ''}`}
                  style={{ padding: '0.28rem 0.3rem', fontSize: '0.72rem' }}
                  disabled={me.formationReady || (!selected && totalSelected >= teamSize)}
                  onClick={() => assignRow(cid, 'front')}
                >
                  Frontal
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${inBack ? 'btn-gold' : ''}`}
                  style={{ padding: '0.28rem 0.3rem', fontSize: '0.72rem' }}
                  disabled={me.formationReady || (!selected && totalSelected >= teamSize)}
                  onClick={() => assignRow(cid, 'back')}
                >
                  Retaguardia
                </button>
              </div>
            </div>
          );
        })}
      </section>
    </main>
  );
};
