import React, { useState } from 'react';
import { CheckCircle2, Search, Shield, Swords, Wand2, X } from 'lucide-react';
import { CHAMPIONS_BY_ID } from '../data/catalog';
import type { PlayerMatchState } from '../types/game';
import type { InspectTarget } from './CardInspectModal';

interface DraftFormationScreenProps {
  me: PlayerMatchState;
  opponent: PlayerMatchState;
  onSubmitFormation: (frontIds: string[], backIds: string[]) => void;
  onInspect: (target: InspectTarget) => void;
}

export const DraftFormationScreen: React.FC<DraftFormationScreenProps> = ({
  me,
  opponent,
  onSubmitFormation,
  onInspect,
}) => {
  const [frontIds, setFrontIds] = useState<string[]>([]);
  const [backIds, setBackIds] = useState<string[]>([]);

  const totalSelected = frontIds.length + backIds.length;
  const isValid = frontIds.length >= 1 && backIds.length >= 1 && totalSelected === 5;

  const assignRow = (champId: string, row: 'front' | 'back') => {
    if (me.formationReady) return;
    const inFront = frontIds.includes(champId);
    const inBack = backIds.includes(champId);

    // Toggle off if already in that row
    if (row === 'front' && inFront) {
      setFrontIds(frontIds.filter((id) => id !== champId));
      return;
    }
    if (row === 'back' && inBack) {
      setBackIds(backIds.filter((id) => id !== champId));
      return;
    }

    // Move between rows if already selected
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

    // Add new if < 5
    if (totalSelected >= 5) return;
    if (row === 'front') setFrontIds([...frontIds, champId]);
    else setBackIds([...backIds, champId]);
  };

  const handleAutoPick = () => {
    if (me.formationReady) return;
    const top5 = me.dealtChampionIds.slice(0, 5);
    setFrontIds(top5.slice(0, 3));
    setBackIds(top5.slice(3, 5));
  };

  return (
    <main className="draft-screen">
      <section className="stone-plate" style={{ padding: '0.85rem 1rem' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.6rem' }}>
          <div>
            <h1 style={{ fontSize: 'clamp(1.05rem, 0.9rem + 0.8vw, 1.4rem)', color: 'var(--gold-bright)' }}>
              Elige 5 Campeones de tus 10 Cartas Repartidas ({totalSelected}/5)
            </h1>
            <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--text-sand)' }}>
              Organízalos boca abajo en <strong>Fila Frontal</strong> (lucha primero, mín. 1) y <strong>Retaguardia</strong> (mín. 1).
            </p>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
            <span className={`badge-chip ${opponent.formationReady ? 'online' : ''}`}>
              {opponent.formationReady ? `✓ ${opponent.name} listo` : `◌ ${opponent.name} eligiendo...`}
            </span>
            {!me.formationReady && (
              <>
                <button type="button" className="btn btn-sm" onClick={handleAutoPick}>
                  <Wand2 size={14} aria-hidden="true" /> Auto 3+2
                </button>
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

        <div className="formation-preview-bar" style={{ paddingInline: 0, paddingBottom: 0 }}>
          <div className="formation-zone-box">
            <div className="formation-zone-title">
              <span>
                <Swords size={14} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} aria-hidden="true" />
                FILA FRONTAL (Lucha primero)
              </span>
              <span>{frontIds.length} campeón(es)</span>
            </div>
            <div className="mini-slots-row">
              {frontIds.length === 0 && (
                <span style={{ fontSize: '0.78rem', color: 'var(--text-ash)' }}>
                  Asigna al menos 1 campeón a la fila frontal
                </span>
              )}
              {frontIds.map((id) => {
                const c = CHAMPIONS_BY_ID[id];
                return (
                  <span key={id} className="mini-champ-pill">
                    {c?.name}
                    {!me.formationReady && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ padding: '0 4px', minBlockSize: 20, minInlineSize: 20 }}
                        onClick={() => assignRow(id, 'front')}
                        aria-label={`Quitar ${c?.name}`}
                      >
                        <X size={12} aria-hidden="true" />
                      </button>
                    )}
                  </span>
                );
              })}
            </div>
          </div>

          <div className="formation-zone-box">
            <div className="formation-zone-title">
              <span>
                <Shield size={14} style={{ verticalAlign: 'text-bottom', marginRight: 5 }} aria-hidden="true" />
                FILA DE RETAGUARDIA (Reserva estratégica)
              </span>
              <span>{backIds.length} campeón(es)</span>
            </div>
            <div className="mini-slots-row">
              {backIds.length === 0 && (
                <span style={{ fontSize: '0.78rem', color: 'var(--text-ash)' }}>
                  Asigna al menos 1 campeón a la retaguardia
                </span>
              )}
              {backIds.map((id) => {
                const c = CHAMPIONS_BY_ID[id];
                return (
                  <span key={id} className="mini-champ-pill">
                    {c?.name}
                    {!me.formationReady && (
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        style={{ padding: '0 4px', minBlockSize: 20, minInlineSize: 20 }}
                        onClick={() => assignRow(id, 'back')}
                        aria-label={`Quitar ${c?.name}`}
                      >
                        <X size={12} aria-hidden="true" />
                      </button>
                    )}
                  </span>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {me.formationReady ? (
        <section className="stone-plate" style={{ padding: '2rem', textAlign: 'center' }}>
          <h2 style={{ color: 'var(--gold-bright)', marginBottom: '0.5rem' }}>
            ¡Tus 5 Campeones están colocados boca abajo en la mesa!
          </h2>
          <p style={{ margin: 0, color: 'var(--text-sand)' }}>
            Esperando a que {opponent.name} confirme su formación para voltear las cartas e iniciar el Combate #1...
          </p>
        </section>
      ) : (
        <section className="stone-plate draft-grid">
          {me.dealtChampionIds.map((cid) => {
            const card = CHAMPIONS_BY_ID[cid];
            if (!card) return null;
            const inFront = frontIds.includes(cid);
            const inBack = backIds.includes(cid);
            const isPicked = inFront || inBack;

            return (
              <div key={cid} className="draft-card-unit">
                <div
                  className={`card-frame interactive ${isPicked ? 'selected' : ''}`}
                  onClick={() => onInspect({ kind: 'campeon', card })}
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
                    <Search size={13} aria-hidden="true" />
                  </button>
                  {isPicked && (
                    <span
                      className="card-tag-overlay"
                      style={{ color: 'var(--gold-bright)', fontSize: '0.74rem' }}
                    >
                      {inFront ? '⚔️ FRONTAL' : '🛡️ RETAGUARDIA'}
                    </span>
                  )}
                </div>

                <div className="draft-row-actions">
                  <button
                    type="button"
                    className={`btn btn-sm ${inFront ? 'btn-crimson' : ''}`}
                    disabled={!isPicked && totalSelected >= 5}
                    onClick={() => assignRow(cid, 'front')}
                  >
                    Frontal
                  </button>
                  <button
                    type="button"
                    className={`btn btn-sm ${inBack ? 'btn-emerald' : ''}`}
                    disabled={!isPicked && totalSelected >= 5}
                    onClick={() => assignRow(cid, 'back')}
                  >
                    Retaguardia
                  </button>
                </div>
              </div>
            );
          })}
        </section>
      )}
    </main>
  );
};
