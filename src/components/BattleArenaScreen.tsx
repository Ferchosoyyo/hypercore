import { assetUrl } from '../assetUrl';
import React, { useState } from 'react';
import {
  Flame,
  RotateCcw,
  Search,
  Shield,
  ShieldOff,
  SkipForward,
  Sparkles,
  Swords,
  Trash2,
  Trophy,
  Zap,
} from 'lucide-react';
import { ABILITIES_BY_ID, CHAMPIONS_BY_ID } from '../data/catalog';
import {
  canPlayAbilityCard,
  evaluateCombatBreakdowns,
  getEligibleFighterSlots,
} from '../engine/gameEngine';
import type {
  CoreType,
  ElementCard,
  MatchState,
  PlayerAction,
  PlayerMatchState,
  TeamChampionSlot,
} from '../types/game';
import type { InspectTarget } from './CardInspectModal';
import { CORE_LABELS, CoreBadge } from './CoreIcons';
import { ModalDialog } from './ModalDialog';

interface BattleArenaScreenProps {
  state: MatchState;
  myIndex: 0 | 1;
  onAction: (action: PlayerAction) => void;
  onInspect: (target: InspectTarget) => void;
  onSendEmoji?: (emoji: string) => void;
}

const CONCRETE_AND_WILD: CoreType[] = ['ataque', 'defensa', 'inteligencia', 'velocidad', 'multicore'];

export const BattleArenaScreen: React.FC<BattleArenaScreenProps> = ({
  state,
  myIndex,
  onAction,
  onInspect,
  onSendEmoji,
}) => {
  const oppIndex: 0 | 1 = myIndex === 0 ? 1 : 0;
  const me = state.players[myIndex];
  const opp = state.players[oppIndex];

  const [mulliganSelected, setMulliganSelected] = useState<string[]>([]);
  const [multicoreModalUid, setMulticoreModalUid] = useState<string | null>(null);
  const [abilityChoiceModal, setAbilityChoiceModal] = useState<{ uid: string; name: string } | null>(null);
  const [greenSacrificeSource, setGreenSacrificeSource] = useState<{
    uid: string;
    fromLocation: 'hand' | 'table';
  } | null>(null);

  const [b0, b1] = evaluateCombatBreakdowns(state);
  const myBreakdown = myIndex === 0 ? b0 : b1;
  const oppBreakdown = oppIndex === 0 ? b0 : b1;

  const myActiveSlot = me.team.find((s) => s.slotId === me.activeSlotId);
  const oppActiveSlot = opp.team.find((s) => s.slotId === opp.activeSlotId);
  const myChamp = myActiveSlot ? CHAMPIONS_BY_ID[myActiveSlot.championId] : null;
  const oppChamp = oppActiveSlot ? CHAMPIONS_BY_ID[oppActiveSlot.championId] : null;

  const isMyCombatTurn = state.phase === 'COMBAT_TURN' && state.turnPlayerIndex === myIndex;
  const myEligibleFighters = getEligibleFighterSlots(me);
  const myEligibleIds = new Set(myEligibleFighters.map((s) => s.slotId));

  const enemyActiveRedCores = opp.tableCores.filter(
    (c) => c.coreType === 'ataque' || (c.coreType === 'multicore' && c.actingAs === 'ataque')
  );

  const toggleMulliganCard = (uid: string) => {
    setMulliganSelected((prev) => (prev.includes(uid) ? prev.filter((x) => x !== uid) : [...prev, uid]));
  };

  const handleConfirmMulligan = () => {
    onAction({ type: 'DO_MULLIGAN', discardUids: mulliganSelected });
    setMulliganSelected([]);
  };

  const handlePlayHandCard = (card: ElementCard) => {
    if (!isMyCombatTurn) return;
    if (card.kind === 'core') {
      if (card.coreType === 'multicore') {
        setMulticoreModalUid(card.uid);
      } else {
        onAction({ type: 'PLAY_CORE', cardUid: card.uid, actingAs: card.coreType });
      }
    } else {
      const def = ABILITIES_BY_ID[card.abilityId];
      if (!def) return;
      const check = canPlayAbilityCard(state, myIndex, card.abilityId);
      if (!check.ok) return;
      const upper = def.name.toUpperCase();
      if (upper.includes('PREMONICIÓN') || upper.includes('PRETIDIGITACIÓN') || upper.includes('PRESTIDIGITACIÓN')) {
        setAbilityChoiceModal({ uid: card.uid, name: def.name });
      } else {
        onAction({ type: 'PLAY_ABILITY', cardUid: card.uid });
      }
    }
  };

  const handleQuickSacrificeGreen = (greenUid: string, fromLocation: 'hand' | 'table') => {
    if (!isMyCombatTurn || enemyActiveRedCores.length === 0) return;
    if (enemyActiveRedCores.length === 1) {
      onAction({
        type: 'SACRIFICE_GREEN_ANNUL_RED',
        myGreenCardUid: greenUid,
        fromLocation,
        enemyRedTableUid: enemyActiveRedCores[0].uid,
      });
    } else {
      setGreenSacrificeSource({ uid: greenUid, fromLocation });
    }
  };

  const renderTeamStrip = (player: PlayerMatchState, isMe: boolean) => {
    const front = player.team.filter((s) => s.row === 'front');
    const back = player.team.filter((s) => s.row === 'back');

    const renderSlot = (slot: TeamChampionSlot) => {
      const champ = CHAMPIONS_BY_ID[slot.championId];
      if (!champ) return null;
      const canPickNow = isMe && state.phase === 'SELECT_FIGHTER' && !me.activeSlotId && myEligibleIds.has(slot.slotId);
      const isFighting = player.activeSlotId === slot.slotId;

      return (
        <div key={slot.slotId} className="champ-slot-thumb">
          <div
            className={`card-frame interactive ${!slot.alive ? 'dead' : ''} ${
              isFighting || canPickNow ? 'selected' : ''
            }`}
            onClick={() => {
              if (canPickNow) {
                onAction({ type: 'PICK_FIGHTER', slotId: slot.slotId });
              } else {
                onInspect({ kind: 'campeon', card: champ });
              }
            }}
            title={canPickNow ? `Elegir a ${champ.name} para combatir` : champ.name}
          >
            <img src={champ.image} alt={champ.name} />
            <span className="card-tag-overlay">
              {canPickNow ? '⚔️ ELEGIR' : isFighting ? '★ EN DUELO' : champ.name}
            </span>
          </div>
        </div>
      );
    };

    return (
      <section className="stone-plate team-strip">
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
          <strong style={{ fontSize: '0.86rem', color: isMe ? 'var(--gold-bright)' : 'var(--text-ivory)' }}>
            {isMe ? `TU FORMACIÓN (${player.name})` : `FORMACIÓN RIVAL (${player.name})`}
          </strong>
          <span className="badge-chip">
            {player.team.filter((t) => t.alive).length}/{player.team.length} vivos
          </span>
          {player.counters.senueloCount > 0 && (
            <span className="badge-chip gold">🛡️ Señuelo ×{player.counters.senueloCount}</span>
          )}
          {player.counters.quemaduraActive && (
            <span className="badge-chip" style={{ borderColor: 'var(--core-ataque)', color: 'hsl(8 85% 78%)' }}>
              🔥 Quemadura (-1500 Def · {player.counters.quemaduraCureVelocityCount}/3 ⚡)
            </span>
          )}
          {!isMe && (
            <span className="badge-chip">Cartas en mano: {player.hand.length}</span>
          )}
        </div>

        <div className="team-rows-cluster">
          <div className="row-group">
            <span className="row-label-vertical">Frontal:</span>
            {front.map(renderSlot)}
          </div>
          <div className="row-group">
            <span className="row-label-vertical">Retaguardia:</span>
            {back.map(renderSlot)}
          </div>
        </div>
      </section>
    );
  };

  const renderCountersButtons = () => {
    const c = me.counters;
    const items: React.ReactNode[] = [];
    if (c.hypernovaActive) {
      items.push(
        <button
          key="hyp"
          type="button"
          className={`btn btn-sm ${c.hypernovaCount >= 5 ? 'btn-crimson' : ''}`}
          disabled={!isMyCombatTurn || c.hypernovaCount < 5}
          onClick={() => onAction({ type: 'ACTIVATE_READY_COUNTER', counter: 'hypernova' })}
        >
          ☄️ Hypernova {c.hypernovaCount}/5
        </button>
      );
    }
    if (c.arborificacionActive) {
      items.push(
        <button
          key="arb"
          type="button"
          className={`btn btn-sm ${c.arborificacionCount >= 5 ? 'btn-emerald' : ''}`}
          disabled={!isMyCombatTurn || c.arborificacionCount < 5}
          onClick={() => onAction({ type: 'ACTIVATE_READY_COUNTER', counter: 'arborificacion' })}
        >
          🌳 Arborificación {c.arborificacionCount}/5
        </button>
      );
    }
    if (c.velocidadDiosActive) {
      items.push(
        <button
          key="vel"
          type="button"
          className={`btn btn-sm ${c.velocidadDiosCount >= 5 ? 'btn-gold' : ''}`}
          disabled={!isMyCombatTurn || c.velocidadDiosCount < 5}
          onClick={() => onAction({ type: 'ACTIVATE_READY_COUNTER', counter: 'velocidadDios' })}
        >
          ⚡ Vel. Dios {c.velocidadDiosCount}/5
        </button>
      );
    }
    if (c.chiveoActive) {
      items.push(
        <button
          key="chi"
          type="button"
          className={`btn btn-sm ${c.chiveoCount >= 4 ? 'btn-gold' : ''}`}
          disabled={!isMyCombatTurn || c.chiveoCount < 4}
          onClick={() => onAction({ type: 'ACTIVATE_READY_COUNTER', counter: 'chiveo' })}
        >
          🐔 Chiveo {c.chiveoCount}/4
        </button>
      );
    }
    return items;
  };

  return (
    <main className="arena-layout">
      {/* Top Strip: Opponent Formation */}
      {renderTeamStrip(opp, false)}

      {/* Middle Stage: 1v1 Combat Arena */}
      <div className="clash-stage">
        {/* Opponent Combatant Board */}
        <section className="stone-plate combatant-board">
          <div className="combatant-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <strong>{opp.name}</strong>
              <span className={`role-tag ${state.attackerIndex === oppIndex ? 'attacker' : 'defender'}`}>
                {state.attackerIndex === oppIndex ? '⚔️ Atacante' : '🛡️ Defensor'}
              </span>
            </div>
            {state.phase === 'COMBAT_TURN' && state.turnPlayerIndex === oppIndex && (
              <span className="badge-chip gold">Turno del Rival...</span>
            )}
          </div>

          <div className="combatant-main">
            <div className="active-fighter-card">
              {oppChamp ? (
                <div
                  className="card-frame interactive"
                  onClick={() => onInspect({ kind: 'campeon', card: oppChamp })}
                >
                  <img src={oppChamp.image} alt={oppChamp.name} />
                  <button
                    type="button"
                    className="card-zoom-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspect({ kind: 'campeon', card: oppChamp });
                    }}
                    aria-label={`Ver ${oppChamp.name}`}
                  >
                    <Search size={12} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="card-frame">
                  <img src={assetUrl('/cards/dorsos/campeones.webp')} alt="Campeón oculto" />
                </div>
              )}
            </div>

            <div className="table-play-area">
              <div className="score-meter-row">
                <span className="score-pill primary-score">Total: {oppBreakdown.finalScore}</span>
                <span className="score-pill">
                  <Flame size={13} color="var(--core-ataque)" aria-hidden="true" /> {oppBreakdown.totalAttackScore}
                </span>
                <span className="score-pill">
                  <Shield size={13} color="var(--core-defensa)" aria-hidden="true" /> {oppBreakdown.totalDefenseScore}
                </span>
              </div>

              <div className="played-cards-tray" aria-label="Cartas en mesa del rival">
                {opp.tableCores.length === 0 && opp.tableAbilities.length === 0 && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-ash)' }}>Sin cartas jugadas en mesa</span>
                )}
                {opp.tableCores.map((tc) => {
                  const isRed = tc.coreType === 'ataque' || (tc.coreType === 'multicore' && tc.actingAs === 'ataque');
                  const targetable = Boolean(greenSacrificeSource && isRed);
                  return (
                    <div key={tc.uid} className="table-mini-card">
                      <div
                        className={`card-frame interactive ${targetable ? 'selected' : ''}`}
                        onClick={() => {
                          if (targetable && greenSacrificeSource) {
                            onAction({
                              type: 'SACRIFICE_GREEN_ANNUL_RED',
                              myGreenCardUid: greenSacrificeSource.uid,
                              fromLocation: greenSacrificeSource.fromLocation,
                              enemyRedTableUid: tc.uid,
                            });
                            setGreenSacrificeSource(null);
                          } else {
                            onInspect({ kind: 'core', coreType: tc.coreType });
                          }
                        }}
                      >
                        <img src={tc.image} alt={tc.coreType} />
                        {tc.coreType === 'multicore' && tc.actingAs !== 'multicore' && (
                          <span className="card-tag-overlay">{CORE_LABELS[tc.actingAs].slice(0, 3)}</span>
                        )}
                      </div>
                    </div>
                  );
                })}
                {opp.tableAbilities.map((ta) => {
                  const def = ABILITIES_BY_ID[ta.abilityId];
                  if (!def) return null;
                  return (
                    <div key={ta.uid} className="table-mini-card">
                      <div
                        className="card-frame interactive"
                        onClick={() => onInspect({ kind: 'habilidad', card: def })}
                      >
                        <img src={def.image} alt={def.name} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {oppBreakdown.activatedSkills.length > 0 && (
                <div className="active-skills-feed">
                  {oppBreakdown.activatedSkills.map((sk, idx) => (
                    <div key={idx} className="skill-trigger-item">
                      <strong>{sk.source}:</strong> {sk.effectSummary}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Center Versus & Deck Status Column */}
        <section className="stone-plate versus-center-panel">
          <div className="vs-medallion">
            <div style={{ fontSize: '0.74rem', color: 'var(--text-sand)', letterSpacing: '0.08em' }}>
              COMBATE #{state.roundNumber}
            </div>
            <div className="vs-scores-compare">
              <span>{myBreakdown.finalScore}</span>
              <span style={{ fontSize: '0.85rem', color: 'var(--text-ash)' }}>VS</span>
              <span>{oppBreakdown.finalScore}</span>
            </div>
          </div>

          <div className="deck-counters-row">
            <span>🃏 Mazo: {state.elementDeck.length}</span>
            <span>♻️ Descarte: {state.discardPile.length}</span>
          </div>

          <div className="combat-log-box" role="log" aria-label="Registro del combate">
            {[...state.combatLog].reverse().slice(0, 10).map((entry, idx) => (
              <div key={idx}>{entry}</div>
            ))}
          </div>

          {onSendEmoji && (
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.35rem' }}>
              {['🔥', '🛡️', '⚡', '👏'].map((em) => (
                <button
                  key={em}
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => onSendEmoji(em)}
                  aria-label={`Enviar reacción ${em}`}
                >
                  {em}
                </button>
              ))}
            </div>
          )}
        </section>

        {/* Local Player Combatant Board */}
        <section className="stone-plate combatant-board" style={{ borderColor: isMyCombatTurn ? 'var(--gold-primary)' : undefined }}>
          <div className="combatant-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <strong style={{ color: 'var(--gold-bright)' }}>{me.name} (Tú)</strong>
              <span className={`role-tag ${state.attackerIndex === myIndex ? 'attacker' : 'defender'}`}>
                {state.attackerIndex === myIndex ? '⚔️ Atacante' : '🛡️ Defensor'}
              </span>
            </div>
            {isMyCombatTurn && <span className="badge-chip online">● Tu Turno de Jugada</span>}
          </div>

          <div className="combatant-main">
            <div className="active-fighter-card">
              {myChamp ? (
                <div
                  className="card-frame interactive"
                  onClick={() => onInspect({ kind: 'campeon', card: myChamp })}
                >
                  <img src={myChamp.image} alt={myChamp.name} />
                  <button
                    type="button"
                    className="card-zoom-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      onInspect({ kind: 'campeon', card: myChamp });
                    }}
                    aria-label={`Ver ${myChamp.name}`}
                  >
                    <Search size={12} aria-hidden="true" />
                  </button>
                </div>
              ) : (
                <div className="card-frame">
                  <img src={assetUrl('/cards/dorsos/campeones.webp')} alt="Elige campeón" />
                </div>
              )}
            </div>

            <div className="table-play-area">
              <div className="score-meter-row">
                <span className="score-pill primary-score">Total: {myBreakdown.finalScore}</span>
                <button
                  type="button"
                  className={`btn btn-sm ${me.combatMods.buffTarget === 'ataque' ? 'btn-crimson' : ''}`}
                  onClick={() => onAction({ type: 'SET_BUFF_TARGET', target: 'ataque' })}
                  title="Dirigir tus puntos de Buff al Ataque"
                >
                  <Flame size={13} aria-hidden="true" /> Ataque: {myBreakdown.totalAttackScore}
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${me.combatMods.buffTarget === 'defensa' ? 'btn-emerald' : ''}`}
                  onClick={() => onAction({ type: 'SET_BUFF_TARGET', target: 'defensa' })}
                  title="Dirigir tus puntos de Buff a la Defensa"
                >
                  <Shield size={13} aria-hidden="true" /> Defensa: {myBreakdown.totalDefenseScore}
                </button>
              </div>

              <div className="played-cards-tray" aria-label="Tus cartas en mesa">
                {me.tableCores.length === 0 && me.tableAbilities.length === 0 && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-ash)' }}>
                    Baja Cores de tu mano para activar tu Base y Habilidades
                  </span>
                )}
                {me.tableCores.map((tc) => {
                  const canSacrificeFromTable =
                    isMyCombatTurn &&
                    enemyActiveRedCores.length > 0 &&
                    (tc.coreType === 'defensa' || (tc.coreType === 'multicore' && tc.actingAs === 'defensa'));
                  return (
                    <div key={tc.uid} className="table-mini-card" style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                      <div
                        className="card-frame interactive"
                        onClick={() => onInspect({ kind: 'core', coreType: tc.coreType })}
                      >
                        <img src={tc.image} alt={tc.coreType} />
                        {tc.coreType === 'multicore' && tc.actingAs !== 'multicore' && (
                          <span className="card-tag-overlay">{CORE_LABELS[tc.actingAs].slice(0, 3)}</span>
                        )}
                      </div>
                      {canSacrificeFromTable && (
                        <button
                          type="button"
                          className="btn btn-sm btn-emerald"
                          style={{ padding: '2px 4px', fontSize: '0.64rem', minBlockSize: 22 }}
                          onClick={() => handleQuickSacrificeGreen(tc.uid, 'table')}
                          title="Sacrificar este Verde para destruir un Core Rojo rival"
                        >
                          Anular 🔥
                        </button>
                      )}
                    </div>
                  );
                })}
                {me.tableAbilities.map((ta) => {
                  const def = ABILITIES_BY_ID[ta.abilityId];
                  if (!def) return null;
                  return (
                    <div key={ta.uid} className="table-mini-card">
                      <div
                        className="card-frame interactive"
                        onClick={() => onInspect({ kind: 'habilidad', card: def })}
                      >
                        <img src={def.image} alt={def.name} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {myBreakdown.activatedSkills.length > 0 && (
                <div className="active-skills-feed">
                  {myBreakdown.activatedSkills.map((sk, idx) => (
                    <div key={idx} className="skill-trigger-item">
                      <strong>{sk.source}:</strong> {sk.effectSummary}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Area: My Team Strip + Interactive Phase Controls / Hand Dock */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
        {renderTeamStrip(me, true)}

        {/* Phase: SELECT_FIGHTER */}
        {state.phase === 'SELECT_FIGHTER' && (
          <section className="stone-plate hand-dock" style={{ textAlign: 'center', padding: '1rem' }}>
            {!me.activeSlotId ? (
              <>
                <h2 style={{ fontSize: '1.05rem', color: 'var(--gold-bright)' }}>
                  <Swords size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} aria-hidden="true" />
                  Toca uno de tus Campeones resaltados en tu Formación para el Combate #{state.roundNumber}
                </h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.55rem', marginTop: '0.4rem' }}>
                  {myEligibleFighters.map((slot) => {
                    const ch = CHAMPIONS_BY_ID[slot.championId];
                    return (
                      <button
                        key={slot.slotId}
                        type="button"
                        className="btn btn-gold"
                        onClick={() => onAction({ type: 'PICK_FIGHTER', slotId: slot.slotId })}
                      >
                        Combatir con {ch?.name} ({ch?.baseAttack}🔥 / {ch?.baseDefense}🍃)
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <div style={{ color: 'var(--gold-bright)', fontWeight: 600 }}>
                Campeón elegido ({myChamp?.name}). Esperando a que {opp.name} elija su campeón...
              </div>
            )}
          </section>
        )}

        {/* Phase: MULLIGAN (Rebobinado) */}
        {state.phase === 'MULLIGAN' && (
          <section className="stone-plate hand-dock">
            <div className="hand-controls-bar">
              <div>
                <strong style={{ color: 'var(--gold-bright)', fontSize: '0.95rem' }}>
                  Fase de Rebobinado — Selecciona las cartas que quieras cambiar (1 intento)
                </strong>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-sand)' }}>
                  Toca las cartas para marcarlas y presiona Rebobinar, o conserva tu mano actual.
                </div>
              </div>
              {!me.mulliganDone ? (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                  <button
                    id="btn-keep-hand"
                    type="button"
                    className="btn"
                    onClick={() => {
                      setMulliganSelected([]);
                      onAction({ type: 'DO_MULLIGAN', discardUids: [] });
                    }}
                  >
                    Conservar Mano
                  </button>
                  <button
                    id="btn-rewind-selected"
                    type="button"
                    className="btn btn-gold"
                    disabled={mulliganSelected.length === 0}
                    onClick={handleConfirmMulligan}
                  >
                    <RotateCcw size={15} aria-hidden="true" /> Rebobinar ({mulliganSelected.length})
                  </button>
                </div>
              ) : (
                <span className="badge-chip online">Esperando a que {opp.name} termine de rebobinar...</span>
              )}
            </div>

            <div className="hand-scroller">
              {me.hand.map((card) => {
                const isMarked = mulliganSelected.includes(card.uid);
                const def = card.kind === 'habilidad' ? ABILITIES_BY_ID[card.abilityId] : null;
                const img = card.kind === 'core' ? card.image : def?.image || '';
                const label = card.kind === 'core' ? CORE_LABELS[card.coreType] : def?.name || '';
                return (
                  <div key={card.uid} className="hand-card-slot">
                    <div
                      className={`card-frame interactive ${isMarked ? 'selected' : ''}`}
                      onClick={() => !me.mulliganDone && toggleMulliganCard(card.uid)}
                    >
                      <img src={img} alt={label} />
                      <button
                        type="button"
                        className="card-zoom-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (card.kind === 'core') onInspect({ kind: 'core', coreType: card.coreType });
                          else if (def) onInspect({ kind: 'habilidad', card: def });
                        }}
                        aria-label={`Ver ${label}`}
                      >
                        <Search size={12} aria-hidden="true" />
                      </button>
                      {isMarked && <span className="card-tag-overlay">🔄 CAMBIAR</span>}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Phase: COMBAT_TURN */}
        {state.phase === 'COMBAT_TURN' && (
          <section className="stone-plate hand-dock">
            <div className="hand-controls-bar">
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
                <strong style={{ color: isMyCombatTurn ? 'var(--gold-bright)' : 'var(--text-sand)' }}>
                  {isMyCombatTurn
                    ? 'Tu Jugada: Baja las cartas que quieras (puedes guardar otras) y pulsa Terminar Jugada'
                    : `Esperando jugada de ${opp.name}...`}
                </strong>
                {renderCountersButtons()}
                {greenSacrificeSource && (
                  <button
                    type="button"
                    className="btn btn-sm btn-crimson"
                    onClick={() => setGreenSacrificeSource(null)}
                  >
                    Cancelar selección de Rojo rival
                  </button>
                )}
              </div>

              <button
                id="btn-end-subturn"
                type="button"
                className="btn btn-gold"
                disabled={!isMyCombatTurn}
                onClick={() => onAction({ type: 'END_COMBAT_SUBTURN' })}
              >
                <SkipForward size={16} aria-hidden="true" />
                {state.actionsTakenThisTurn > 0 ? 'Terminar Jugada' : 'Pasar (No jugar más)'}
              </button>
            </div>

            <div className="hand-scroller">
              {me.hand.length === 0 && (
                <div style={{ padding: '0.8rem', fontSize: '0.85rem', color: 'var(--text-ash)' }}>
                  No te quedan cartas en la mano para este combate.
                </div>
              )}
              {me.hand.map((card) => {
                const def = card.kind === 'habilidad' ? ABILITIES_BY_ID[card.abilityId] : null;
                const img = card.kind === 'core' ? card.image : def?.image || '';
                const label = card.kind === 'core' ? CORE_LABELS[card.coreType] : def?.name || '';
                const abilityCheck =
                  card.kind === 'habilidad' ? canPlayAbilityCard(state, myIndex, card.abilityId) : { ok: true };
                const canSacrificeGreenFromHand =
                  isMyCombatTurn &&
                  enemyActiveRedCores.length > 0 &&
                  card.kind === 'core' &&
                  (card.coreType === 'defensa' || card.coreType === 'multicore');

                return (
                  <div key={card.uid} className="hand-card-slot">
                    <div
                      className="card-frame interactive"
                      onClick={() => {
                        if (isMyCombatTurn && abilityCheck.ok) {
                          handlePlayHandCard(card);
                        } else if (card.kind === 'core') {
                          onInspect({ kind: 'core', coreType: card.coreType });
                        } else if (def) {
                          onInspect({ kind: 'habilidad', card: def });
                        }
                      }}
                      title={abilityCheck.reason || `Jugar ${label}`}
                    >
                      <img src={img} alt={label} />
                      <button
                        type="button"
                        className="card-zoom-btn"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (card.kind === 'core') onInspect({ kind: 'core', coreType: card.coreType });
                          else if (def) onInspect({ kind: 'habilidad', card: def });
                        }}
                        aria-label={`Inspeccionar ${label}`}
                      >
                        <Search size={12} aria-hidden="true" />
                      </button>
                    </div>

                    {card.kind === 'core' ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <button
                          type="button"
                          className="btn btn-sm"
                          style={{ padding: '0.28rem 0.4rem', fontSize: '0.73rem' }}
                          disabled={!isMyCombatTurn}
                          onClick={() => handlePlayHandCard(card)}
                        >
                          {card.coreType === 'multicore' ? 'Elegir Core' : 'Bajar'}
                        </button>
                        {canSacrificeGreenFromHand && (
                          <button
                            type="button"
                            className="btn btn-sm btn-emerald"
                            style={{ padding: '0.24rem 0.35rem', fontSize: '0.68rem' }}
                            onClick={() => handleQuickSacrificeGreen(card.uid, 'hand')}
                            title="Sacrificar este Core como Verde para anular un Core Rojo rival"
                          >
                            <ShieldOff size={11} aria-hidden="true" /> Anular Rojo
                          </button>
                        )}
                      </div>
                    ) : (
                      <div style={{ display: 'flex', gap: 3 }}>
                        <button
                          type="button"
                          className="btn btn-sm btn-gold"
                          style={{ flex: 1, padding: '0.28rem 0.35rem', fontSize: '0.72rem' }}
                          disabled={!isMyCombatTurn || !abilityCheck.ok}
                          onClick={() => handlePlayHandCard(card)}
                          title={abilityCheck.reason}
                        >
                          <Sparkles size={11} aria-hidden="true" /> Activar
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost"
                          style={{ padding: '0.28rem 0.35rem' }}
                          disabled={!isMyCombatTurn}
                          onClick={() => onAction({ type: 'DISCARD_HAND_ABILITY_FOR_BUFF', cardUid: card.uid })}
                          title="Desechar Habilidad"
                          aria-label={`Desechar ${label}`}
                        >
                          <Trash2 size={12} aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Multicore Element Selector Modal */}
      <ModalDialog
        open={Boolean(multicoreModalUid)}
        title="Multicore — ¿Como qué elemento deseas jugarlo?"
        onClose={() => setMulticoreModalUid(null)}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-sand)' }}>
            Si lo juegas como <strong>Ataque (Rojo)</strong> o <strong>Defensa (Verde)</strong> activará la Base correspondiente además de contar para tus combinaciones.
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(10rem, 1fr))', gap: '0.55rem' }}>
            {CONCRETE_AND_WILD.map((cType) => (
              <button
                key={cType}
                type="button"
                className="btn"
                style={{ justifyContent: 'flex-start', padding: '0.7rem 0.9rem' }}
                onClick={() => {
                  if (multicoreModalUid) {
                    onAction({ type: 'PLAY_CORE', cardUid: multicoreModalUid, actingAs: cType });
                  }
                  setMulticoreModalUid(null);
                }}
              >
                <CoreBadge type={cType} />
                <span>
                  {CORE_LABELS[cType]}
                  {cType === 'ataque' ? ' (+Base 🔥)' : cType === 'defensa' ? ' (+Base 🍃)' : ''}
                </span>
              </button>
            ))}
          </div>
        </div>
      </ModalDialog>

      {/* Premonición / Prestidigitación Core Choice Modal */}
      <ModalDialog
        open={Boolean(abilityChoiceModal)}
        title={`${abilityChoiceModal?.name || 'Habilidad'} — Selecciona un Tipo de Core`}
        onClose={() => setAbilityChoiceModal(null)}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(9.5rem, 1fr))', gap: '0.55rem' }}>
          {CONCRETE_AND_WILD.map((cType) => (
            <button
              key={cType}
              type="button"
              className="btn"
              onClick={() => {
                if (abilityChoiceModal) {
                  onAction({ type: 'PLAY_ABILITY', cardUid: abilityChoiceModal.uid, targetMeta: cType });
                }
                setAbilityChoiceModal(null);
              }}
            >
              <CoreBadge type={cType} /> {CORE_LABELS[cType]}
            </button>
          ))}
        </div>
      </ModalDialog>

      {/* Combat Resolution Summary Modal */}
      <ModalDialog
        open={state.phase === 'COMBAT_RESULT' && Boolean(state.lastResolution)}
        title={`Resultado del Combate #${state.lastResolution?.roundNumber || state.roundNumber}`}
        allowLightDismiss={false}
        onClose={() => {}}
        footer={
          <button
            id="btn-next-combat"
            type="button"
            className="btn btn-gold"
            onClick={() => onAction({ type: 'ACKNOWLEDGE_COMBAT_RESULT' })}
          >
            <Zap size={16} aria-hidden="true" /> Continuar al Siguiente Combate
          </button>
        }
      >
        {state.lastResolution && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div
              className="skill-detail-box"
              style={{ textAlign: 'center', borderColor: 'var(--gold-primary)', padding: '1rem' }}
            >
              <div style={{ fontSize: '1.2rem', fontFamily: 'var(--font-display)', color: 'var(--gold-bright)' }}>
                {state.lastResolution.p0ChampionName} ({state.lastResolution.p0Score}) VS{' '}
                {state.lastResolution.p1ChampionName} ({state.lastResolution.p1Score})
              </div>
              <p style={{ margin: '0.45rem 0 0', fontWeight: 600 }}>
                {state.lastResolution.eliminatedSlotInfo}
              </p>
            </div>
            {state.lastResolution.notes.length > 1 && (
              <ul style={{ margin: 0, paddingLeft: '1.2rem', fontSize: '0.88rem', color: 'var(--text-sand)' }}>
                {state.lastResolution.notes.map((n, i) => (
                  <li key={i}>{n}</li>
                ))}
              </ul>
            )}
          </div>
        )}
      </ModalDialog>

      {/* Final Game Over Modal */}
      <ModalDialog
        open={state.phase === 'GAME_OVER'}
        title="¡Fin del Duelo Hypercore!"
        allowLightDismiss={false}
        onClose={() => {}}
        footer={
          <button
            id="btn-rematch"
            type="button"
            className="btn btn-gold"
            onClick={() => onAction({ type: 'REMATCH' })}
          >
            <Trophy size={16} aria-hidden="true" /> Jugar Revancha
          </button>
        }
      >
        <div style={{ textAlign: 'center', padding: '1.2rem 0.5rem' }}>
          <Trophy size={48} color="var(--gold-bright)" style={{ margin: '0 auto 0.75rem' }} aria-hidden="true" />
          <h2 style={{ fontSize: '1.5rem', color: 'var(--gold-bright)', marginBottom: '0.5rem' }}>
            {state.winnerPlayerIndex === myIndex
              ? '¡VICTORIA! Eliminaste a todos los campeones enemigos'
              : `${opp.name} conquistó el Hypernúcleo`}
          </h2>
          <p style={{ margin: 0, color: 'var(--text-sand)' }}>
            Todos los campeones del equipo rival cayeron tras {state.roundNumber} combates.
          </p>
        </div>
      </ModalDialog>
    </main>
  );
};
