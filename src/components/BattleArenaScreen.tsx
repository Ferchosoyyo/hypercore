import { assetUrl } from '../assetUrl';
import React, { useState } from 'react';
import {
  Flame,
  Lock,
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
  CombatBreakdown,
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

const CONCRETE_AND_WILD: CoreType[] = ['multicore', 'ataque', 'defensa', 'inteligencia', 'velocidad'];

const COLOR_NAMES: Record<CoreType, string> = {
  multicore: 'Morada (Multicore)',
  ataque: 'Roja (Ataque)',
  defensa: 'Verde (Defensa)',
  inteligencia: 'Azul (Inteligencia)',
  velocidad: 'Amarilla (Velocidad)',
};

const SHORT_COLOR_TAG: Record<CoreType, string> = {
  multicore: 'MORADA',
  ataque: 'ROJA',
  defensa: 'VERDE',
  inteligencia: 'AZUL',
  velocidad: 'AMAR.',
};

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
  const [greenHandSacrificeUid, setGreenHandSacrificeUid] = useState<string | null>(null);
  const [statPromptPulse, setStatPromptPulse] = useState(false);

  const [b0, b1] = evaluateCombatBreakdowns(state);
  const myBreakdown = myIndex === 0 ? b0 : b1;
  const oppBreakdown = oppIndex === 0 ? b0 : b1;

  const myActiveSlot = me.team.find((s) => s.slotId === me.activeSlotId);
  const oppActiveSlot = opp.team.find((s) => s.slotId === opp.activeSlotId);
  const myChamp = myActiveSlot ? CHAMPIONS_BY_ID[myActiveSlot.championId] : null;
  const oppChamp = oppActiveSlot ? CHAMPIONS_BY_ID[oppActiveSlot.championId] : null;

  const isMyCombatTurn = state.phase === 'COMBAT_TURN' && state.turnPlayerIndex === myIndex;
  const myChosenStat = me.combatMods.chosenStat;
  const oppChosenStat = opp.combatMods.chosenStat;

  const myEligibleFighters = getEligibleFighterSlots(me);
  const myEligibleIds = new Set(myEligibleFighters.map((s) => s.slotId));

  const enemyActiveRedCores = opp.tableCores.filter((c) => c.actingAs === 'ataque');

  const remindChooseStatFirst = () => {
    setStatPromptPulse(true);
    window.setTimeout(() => setStatPromptPulse(false), 1200);
  };

  const toggleMulliganCard = (uid: string) => {
    setMulliganSelected((prev) => (prev.includes(uid) ? prev.filter((x) => x !== uid) : [...prev, uid]));
  };

  const handleConfirmMulligan = () => {
    onAction({ type: 'DO_MULLIGAN', discardUids: mulliganSelected });
    setMulliganSelected([]);
  };

  const handlePlayHandCard = (card: ElementCard) => {
    if (!isMyCombatTurn) return;
    if (myChosenStat === null) {
      remindChooseStatFirst();
      return;
    }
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

  const handleEliminateRedFromHand = (handCardUid: string) => {
    if (!isMyCombatTurn || enemyActiveRedCores.length === 0) return;
    if (myChosenStat === null) {
      remindChooseStatFirst();
      return;
    }
    if (enemyActiveRedCores.length === 1) {
      onAction({
        type: 'SACRIFICE_GREEN_ANNUL_RED',
        myGreenCardUid: handCardUid,
        enemyRedTableUid: enemyActiveRedCores[0].uid,
      });
    } else {
      setGreenHandSacrificeUid(handCardUid);
    }
  };

  const renderStanceBadge = (stance: 'ataque' | 'defensa' | null) => {
    if (stance === 'ataque') {
      return (
        <span className="role-tag attacker" title="Solo Ataque está activo para este jugador en este combate">
          🔥 Juega con ATAQUE
        </span>
      );
    }
    if (stance === 'defensa') {
      return (
        <span
          className="role-tag"
          style={{
            background: 'hsl(136 52% 20%)',
            borderColor: 'hsl(136 55% 46%)',
            color: 'hsl(136 80% 86%)',
          }}
          title="Solo Defensa está activa para este jugador en este combate"
        >
          🍃 Juega con DEFENSA
        </span>
      );
    }
    return (
      <span className="badge-chip" title="Aún no ha elegido si jugará con Ataque o Defensa">
        ⏳ Eligiendo Ataque/Defensa
      </span>
    );
  };

  const renderScoreBreakdownRow = (bd: CombatBreakdown) => {
    if (bd.stance === 'ataque') {
      const extra = bd.magicalAttack + bd.buffPool;
      return (
        <div className="score-meter-row">
          <span className="score-pill primary-score">
            <Flame size={14} color="var(--core-ataque)" aria-hidden="true" /> Ataque: {bd.totalAttackScore}
          </span>
          <span className="score-pill" title="Cada carta Roja (o Morada como Roja) suma 1 vez tu Daño Base al puntaje">
            Base {bd.effectiveBaseAttack}{' '}
            {bd.redActivations > 0
              ? `· Activada ×${bd.redActivations} (+${bd.physicalAttack})`
              : '· Sin activar (+0)'}
          </span>
          {extra !== 0 && (
            <span className="score-pill">
              Hab/Buff: {extra > 0 ? `+${extra}` : extra}
            </span>
          )}
          <span className="score-pill" style={{ opacity: 0.52 }} title="Solo se puede activar una estadística por combate">
            <Lock size={11} aria-hidden="true" /> Defensa inactiva
          </span>
        </div>
      );
    }

    if (bd.stance === 'defensa') {
      const extra = bd.magicalDefense + bd.buffPool;
      return (
        <div className="score-meter-row">
          <span className="score-pill primary-score">
            <Shield size={14} color="var(--core-defensa)" aria-hidden="true" /> Defensa: {bd.totalDefenseScore}
          </span>
          <span className="score-pill" title="Cada carta Verde (o Morada como Verde) suma 1 vez tu Defensa Base al puntaje">
            Base {bd.effectiveBaseDefense}{' '}
            {bd.greenActivations > 0
              ? `· Activada ×${bd.greenActivations} (+${bd.physicalDefense})`
              : '· Sin activar (+0)'}
          </span>
          {extra !== 0 && (
            <span className="score-pill">
              Hab/Buff: {extra > 0 ? `+${extra}` : extra}
            </span>
          )}
          <span className="score-pill" style={{ opacity: 0.52 }} title="Solo se puede activar una estadística por combate">
            <Lock size={11} aria-hidden="true" /> Ataque inactivo
          </span>
        </div>
      );
    }

    return (
      <div className="score-meter-row">
        <span className="score-pill primary-score">Puntaje: 0</span>
        <span className="score-pill" style={{ color: 'var(--text-sand)' }}>
          Base 🔥 {bd.effectiveBaseAttack} / Base 🍃 {bd.effectiveBaseDefense} (sin elegir)
        </span>
      </div>
    );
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
          {!isMe && <span className="badge-chip">Cartas en mano: {player.hand.length}</span>}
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
          disabled={!isMyCombatTurn || myChosenStat === null || c.hypernovaCount < 5}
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
          disabled={!isMyCombatTurn || myChosenStat === null || c.arborificacionCount < 5}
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
          disabled={!isMyCombatTurn || myChosenStat === null || c.velocidadDiosCount < 5}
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
          disabled={!isMyCombatTurn || myChosenStat === null || c.chiveoCount < 4}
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
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
              <strong>{opp.name}</strong>
              <span className="badge-chip">
                {state.attackerIndex === oppIndex ? '1º en jugar' : '2º en jugar'}
              </span>
              {state.phase === 'COMBAT_TURN' && renderStanceBadge(oppChosenStat)}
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
              {renderScoreBreakdownRow(oppBreakdown)}

              <div className="played-cards-tray" aria-label="Cartas en mesa del rival">
                {opp.tableCores.length === 0 && opp.tableAbilities.length === 0 && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-ash)' }}>Sin cartas jugadas en mesa</span>
                )}
                {opp.tableCores.map((tc) => {
                  const isRed = tc.actingAs === 'ataque';
                  const targetable = Boolean(greenHandSacrificeUid && isRed);
                  return (
                    <div key={tc.uid} className="table-mini-card">
                      <div
                        className={`card-frame interactive ${targetable ? 'selected' : ''}`}
                        onClick={() => {
                          if (targetable && greenHandSacrificeUid) {
                            onAction({
                              type: 'SACRIFICE_GREEN_ANNUL_RED',
                              myGreenCardUid: greenHandSacrificeUid,
                              enemyRedTableUid: tc.uid,
                            });
                            setGreenHandSacrificeUid(null);
                          } else {
                            onInspect({ kind: 'core', coreType: tc.coreType });
                          }
                        }}
                        title={
                          targetable
                            ? 'Toca esta Roja rival para eliminarla con tu carta de la mano'
                            : `${CORE_LABELS[tc.coreType]} (usada como ${COLOR_NAMES[tc.actingAs]})`
                        }
                      >
                        <img src={tc.image} alt={tc.coreType} />
                        {tc.coreType === 'multicore' && (
                          <span className="card-tag-overlay">{SHORT_COLOR_TAG[tc.actingAs]}</span>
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
            {state.phase === 'COMBAT_TURN' && (
              <div style={{ fontSize: '0.72rem', color: 'var(--text-sand)', marginTop: 2 }}>
                {myChosenStat === 'ataque' ? '🔥 Ataque' : myChosenStat === 'defensa' ? '🍃 Defensa' : '⏳ ?'}{' '}
                contra{' '}
                {oppChosenStat === 'ataque' ? '🔥 Ataque' : oppChosenStat === 'defensa' ? '🍃 Defensa' : '⏳ ?'}
              </div>
            )}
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
        <section
          className="stone-plate combatant-board"
          style={{ borderColor: isMyCombatTurn ? 'var(--gold-primary)' : undefined }}
        >
          <div className="combatant-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', flexWrap: 'wrap' }}>
              <strong style={{ color: 'var(--gold-bright)' }}>{me.name} (Tú)</strong>
              <span className="badge-chip">
                {state.attackerIndex === myIndex ? '1º en jugar' : '2º en jugar'}
              </span>
              {state.phase === 'COMBAT_TURN' && renderStanceBadge(myChosenStat)}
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
              {renderScoreBreakdownRow(myBreakdown)}

              <div className="played-cards-tray" aria-label="Tus cartas en mesa">
                {me.tableCores.length === 0 && me.tableAbilities.length === 0 && (
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-ash)' }}>
                    {myChosenStat === null
                      ? 'Primero elige si juegas este combate con Ataque o con Defensa'
                      : `Baja Cores de tu mano para activar tu Base de ${
                          myChosenStat === 'ataque' ? 'Ataque (Rojas/Moradas)' : 'Defensa (Verdes/Moradas)'
                        } y tus combinaciones`}
                  </span>
                )}
                {me.tableCores.map((tc) => (
                  <div key={tc.uid} className="table-mini-card">
                    <div
                      className="card-frame interactive"
                      onClick={() => onInspect({ kind: 'core', coreType: tc.coreType })}
                      title={`${CORE_LABELS[tc.coreType]} en mesa (usada como ${COLOR_NAMES[tc.actingAs]}). Ya en mesa no puede retirarse para eliminar Rojas rivales.`}
                    >
                      <img src={tc.image} alt={tc.coreType} />
                      {tc.coreType === 'multicore' && (
                        <span className="card-tag-overlay">{SHORT_COLOR_TAG[tc.actingAs]}</span>
                      )}
                    </div>
                  </div>
                ))}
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
                  Revisa tu mano para decidir si maximizarás Ataque o Defensa. Toca cartas para cambiarlas o conserva tu mano.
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
            {/* Mandatory Single-Stat Strategy Choice Banner */}
            {myChosenStat === null && (
              <div
                style={{
                  padding: '0.65rem 0.8rem',
                  borderRadius: 'var(--radius-sm)',
                  background: statPromptPulse ? 'hsl(38 55% 22%)' : 'hsl(34 30% 13%)',
                  border: `1.5px solid ${statPromptPulse ? 'var(--gold-bright)' : 'var(--gold-primary)'}`,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.6rem',
                }}
              >
                <div>
                  <strong style={{ color: 'var(--gold-bright)', fontSize: '0.92rem' }}>
                    ¿Con qué estadística jugarás este combate? (Solo puedes activar una)
                  </strong>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-sand)' }}>
                    Elige maximizar <strong>Ataque</strong> o <strong>Defensa</strong> según tu mano. Gana quien logre el puntaje más alto al final.
                  </div>
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                  <button
                    id="btn-choose-ataque"
                    type="button"
                    className="btn btn-crimson"
                    onClick={() => onAction({ type: 'CHOOSE_COMBAT_STAT', stat: 'ataque' })}
                  >
                    <Flame size={16} aria-hidden="true" /> Jugar con ATAQUE (Base {myBreakdown.effectiveBaseAttack})
                  </button>
                  <button
                    id="btn-choose-defensa"
                    type="button"
                    className="btn btn-emerald"
                    onClick={() => onAction({ type: 'CHOOSE_COMBAT_STAT', stat: 'defensa' })}
                  >
                    <Shield size={16} aria-hidden="true" /> Jugar con DEFENSA (Base {myBreakdown.effectiveBaseDefense})
                  </button>
                </div>
              </div>
            )}

            <div className="hand-controls-bar">
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.5rem' }}>
                <strong style={{ color: isMyCombatTurn ? 'var(--gold-bright)' : 'var(--text-sand)' }}>
                  {!isMyCombatTurn
                    ? `Esperando jugada de ${opp.name}...`
                    : myChosenStat === null
                      ? 'Paso 1: Elige arriba si juegas con Ataque o con Defensa antes de bajar tus cartas'
                      : `Tu Jugada (${myChosenStat === 'ataque' ? '🔥 ATAQUE' : '🍃 DEFENSA'}): Baja las cartas que quieras o guarda en mano`}
                </strong>
                {renderCountersButtons()}
                {greenHandSacrificeUid && (
                  <button
                    type="button"
                    className="btn btn-sm btn-crimson"
                    onClick={() => setGreenHandSacrificeUid(null)}
                  >
                    Toca la Roja rival a eliminar (Cancelar)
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
                const canEliminateEnemyRedWithGreen =
                  isMyCombatTurn &&
                  enemyActiveRedCores.length > 0 &&
                  card.kind === 'core' &&
                  card.coreType === 'defensa';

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
                      title={abilityCheck.reason || `Usar ${label}`}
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
                          className={`btn btn-sm ${card.coreType === 'multicore' ? 'btn-gold' : ''}`}
                          style={{ padding: '0.28rem 0.38rem', fontSize: '0.72rem' }}
                          disabled={!isMyCombatTurn}
                          onClick={() => handlePlayHandCard(card)}
                          title={
                            card.coreType === 'multicore'
                              ? 'Elegir cómo usar esta Carta Morada (como Morada, otro color o eliminar Roja rival)'
                              : card.coreType === 'defensa'
                                ? 'Bajar Verde a mesa (recuerda: una vez en mesa ya no podrá usarse para eliminar una Roja rival)'
                                : `Bajar ${label} a mesa`
                          }
                        >
                          {card.coreType === 'multicore' ? '🟣 Usar Morada' : 'Bajar a Mesa'}
                        </button>
                        {canEliminateEnemyRedWithGreen && (
                          <button
                            type="button"
                            className="btn btn-sm btn-emerald"
                            style={{ padding: '0.24rem 0.35rem', fontSize: '0.68rem' }}
                            onClick={() => handleEliminateRedFromHand(card.uid)}
                            title="Usar esta Verde directamente desde tu mano para eliminar una Roja rival en mesa"
                          >
                            <ShieldOff size={11} aria-hidden="true" /> Eliminar Roja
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
                          onClick={() => {
                            if (myChosenStat === null) {
                              remindChooseStatFirst();
                              return;
                            }
                            onAction({ type: 'DISCARD_HAND_ABILITY_FOR_BUFF', cardUid: card.uid });
                          }}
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

      {/* Carta Morada (Multicore) Full Options Modal */}
      <ModalDialog
        open={Boolean(multicoreModalUid)}
        title="Carta Morada (Multicore) — ¿Cómo deseas usarla?"
        onClose={() => setMulticoreModalUid(null)}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-sand)' }}>
            Elige si deseas bajarla a tu mesa como <strong>Morada</strong> o como <strong>otro color</strong>, o usarla desde tu mano para <strong>eliminar una Roja rival</strong>:
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(13.5rem, 1fr))', gap: '0.55rem' }}>
            {CONCRETE_AND_WILD.map((cType) => {
              let subtitle = 'Cuenta en mesa para combinaciones y habilidades de este color';
              if (cType === 'multicore') {
                subtitle = 'Queda en mesa como Morada para habilidades que piden Core Morado';
              } else if (cType === 'ataque') {
                subtitle =
                  myChosenStat === 'ataque'
                    ? `Activa / suma +1 vez tu Base de Ataque (+${myBreakdown.effectiveBaseAttack}) y cuenta como Roja`
                    : 'Solo para combinación Roja (no activa Ataque porque juegas con Defensa)';
              } else if (cType === 'defensa') {
                subtitle =
                  myChosenStat === 'defensa'
                    ? `Activa / suma +1 vez tu Base de Defensa (+${myBreakdown.effectiveBaseDefense}) y cuenta como Verde`
                    : 'Solo para combinación Verde (no activa Defensa porque juegas con Ataque)';
              }

              return (
                <button
                  key={cType}
                  type="button"
                  className="btn"
                  style={{
                    flexDirection: 'column',
                    alignItems: 'flex-start',
                    textAlign: 'left',
                    padding: '0.65rem 0.85rem',
                    gap: '0.28rem',
                  }}
                  onClick={() => {
                    if (multicoreModalUid) {
                      onAction({ type: 'PLAY_CORE', cardUid: multicoreModalUid, actingAs: cType });
                    }
                    setMulticoreModalUid(null);
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
                    <CoreBadge type={cType} /> Usar como {COLOR_NAMES[cType]}
                  </span>
                  <span style={{ fontSize: '0.74rem', color: 'var(--text-sand)', fontWeight: 400 }}>{subtitle}</span>
                </button>
              );
            })}
          </div>

          <div
            className="skill-detail-box"
            style={{ marginBottom: 0, borderColor: enemyActiveRedCores.length > 0 ? 'hsl(136 55% 46%)' : undefined }}
          >
            <strong style={{ display: 'block', fontSize: '0.86rem', color: 'var(--gold-bright)', marginBottom: '0.4rem' }}>
              🛡️💥 O usar como Verde para ELIMINAR una Roja Rival en mesa:
            </strong>
            {enemyActiveRedCores.length === 0 ? (
              <button type="button" className="btn btn-sm" disabled style={{ width: '100%' }}>
                El rival no tiene cartas Rojas activas en mesa
              </button>
            ) : (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                {enemyActiveRedCores.map((rc, idx) => (
                  <button
                    key={rc.uid}
                    type="button"
                    className="btn btn-emerald btn-sm"
                    onClick={() => {
                      if (multicoreModalUid) {
                        onAction({
                          type: 'SACRIFICE_GREEN_ANNUL_RED',
                          myGreenCardUid: multicoreModalUid,
                          enemyRedTableUid: rc.uid,
                        });
                      }
                      setMulticoreModalUid(null);
                    }}
                  >
                    <ShieldOff size={13} aria-hidden="true" /> Eliminar{' '}
                    {rc.coreType === 'multicore' ? 'Morada (usada como Roja)' : 'Roja'} Rival #{idx + 1} (ambas al descarte)
                  </button>
                ))}
              </div>
            )}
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
              <CoreBadge type={cType} /> {COLOR_NAMES[cType]}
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
              <div style={{ fontSize: '1.15rem', fontFamily: 'var(--font-display)', color: 'var(--gold-bright)' }}>
                {state.lastResolution.p0ChampionName} (
                {state.lastResolution.p0Breakdown.stance === 'defensa' ? '🍃 Defensa' : '🔥 Ataque'}:{' '}
                {state.lastResolution.p0Score}) VS {state.lastResolution.p1ChampionName} (
                {state.lastResolution.p1Breakdown.stance === 'defensa' ? '🍃 Defensa' : '🔥 Ataque'}:{' '}
                {state.lastResolution.p1Score})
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
