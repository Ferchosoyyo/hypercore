import { assetUrl } from '../assetUrl';
import React, { useEffect, useRef, useState } from 'react';
import {
  Eye,
  Flame,
  FlaskConical,
  Lock,
  RotateCcw,
  ScrollText,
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
  ChampionCardDef,
  CombatBreakdown,
  CoreType,
  ElementCard,
  MatchState,
  PlayerAction,
  PlayerMatchState,
  TeamChampionSlot,
} from '../types/game';
import type { InspectTarget } from './CardInspectModal';
import {
  CORE_COLOR_NAMES,
  CORE_IMAGES,
  CORE_LABELS,
  CORE_SHORT_TAGS,
  CoreBadge,
} from './CoreIcons';
import { ModalDialog } from './ModalDialog';

interface BattleArenaScreenProps {
  state: MatchState;
  myIndex: 0 | 1;
  onAction: (action: PlayerAction) => void;
  onInspect: (target: InspectTarget) => void;
  onSendEmoji?: (emoji: string) => void;
  onExitToLobby?: () => void;
}

const MULTICORE_OPTIONS: CoreType[] = ['multicore', 'ataque', 'defensa', 'inteligencia', 'velocidad'];

export const BattleArenaScreen: React.FC<BattleArenaScreenProps> = ({
  state,
  myIndex,
  onAction,
  onInspect,
  onSendEmoji,
  onExitToLobby,
}) => {
  const oppIndex: 0 | 1 = myIndex === 0 ? 1 : 0;
  const me = state.players[myIndex];
  const opp = state.players[oppIndex];
  const dualMode = Boolean(state.settings?.dualAttackDefense);

  const [mulliganSelected, setMulliganSelected] = useState<string[]>([]);
  const [multicoreModalUid, setMulticoreModalUid] = useState<string | null>(null);
  const [abilityChoiceModal, setAbilityChoiceModal] = useState<{ uid: string; name: string } | null>(null);
  const [greenHandSacrificeUid, setGreenHandSacrificeUid] = useState<string | null>(null);
  const [statPromptPulse, setStatPromptPulse] = useState(false);
  const [discardModalOpen, setDiscardModalOpen] = useState(false);
  const [logModalOpen, setLogModalOpen] = useState(false);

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
  const needsStatChoice = !dualMode && myChosenStat === null;

  const myEligibleFighters = getEligibleFighterSlots(me);
  const myEligibleIds = new Set(myEligibleFighters.map((s) => s.slotId));

  const configuredTurnSeconds = state.settings?.turnTimerSeconds ?? 60;
  const isTimerEnabled = configuredTurnSeconds > 0 && state.phase !== 'COMBAT_RESULT' && state.phase !== 'GAME_OVER';
  const isMyActionWindow =
    (state.phase === 'SELECT_FIGHTER' && !me.activeSlotId && myEligibleFighters.length > 0) ||
    (state.phase === 'MULLIGAN' && !me.mulliganDone) ||
    isMyCombatTurn;

  const [timerState, setTimerState] = useState<{ key: string; seconds: number }>({
    key: '',
    seconds: configuredTurnSeconds,
  });
  const timeoutFiredRef = useRef<string>('');

  const timerResetKey = `${state.roundNumber}_${state.phase}_${state.turnPlayerIndex}_${state.actionsTakenThisTurn}_${state.consecutivePasses}_${state.elementDeck.length}_${Boolean(me.activeSlotId)}_${me.mulliganDone}_${configuredTurnSeconds}`;
  const turnSecondsLeft = timerState.key === timerResetKey ? timerState.seconds : configuredTurnSeconds;

  useEffect(() => {
    timeoutFiredRef.current = '';
    if (!isTimerEnabled || !isMyActionWindow) return;

    const id = window.setInterval(() => {
      setTimerState((prev) => {
        const cur = prev.key === timerResetKey ? prev.seconds : configuredTurnSeconds;
        return { key: timerResetKey, seconds: cur > 0 ? cur - 1 : 0 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerResetKey, isTimerEnabled, isMyActionWindow, configuredTurnSeconds]);

  useEffect(() => {
    if (!isTimerEnabled || !isMyActionWindow || timerState.key !== timerResetKey || timerState.seconds > 0) return;
    if (timeoutFiredRef.current === timerResetKey) return;
    timeoutFiredRef.current = timerResetKey;

    if (state.phase === 'SELECT_FIGHTER' && !me.activeSlotId && myEligibleFighters.length > 0) {
      onAction({ type: 'PICK_FIGHTER', slotId: myEligibleFighters[0].slotId });
    } else if (state.phase === 'MULLIGAN' && !me.mulliganDone) {
      setMulliganSelected([]);
      onAction({ type: 'DO_MULLIGAN', discardUids: [] });
    } else if (isMyCombatTurn) {
      if (needsStatChoice && myChamp) {
        onAction({
          type: 'CHOOSE_COMBAT_STAT',
          stat: myChamp.baseAttack >= myChamp.baseDefense ? 'ataque' : 'defensa',
        });
      }
      onAction({ type: 'END_COMBAT_SUBTURN' });
    }
  }, [
    timerState,
    isTimerEnabled,
    isMyActionWindow,
    timerResetKey,
    state.phase,
    me.activeSlotId,
    me.mulliganDone,
    myEligibleFighters,
    isMyCombatTurn,
    needsStatChoice,
    myChamp,
    onAction,
  ]);

  const enemyActiveRedCores = opp.tableCores.filter((c) => c.actingAs === 'ataque');
  const topDiscard = state.discardPile.length > 0 ? state.discardPile[state.discardPile.length - 1] : null;
  const topDiscardDef = topDiscard && topDiscard.kind === 'habilidad' ? ABILITIES_BY_ID[topDiscard.abilityId] : null;
  const topDiscardImg = topDiscard
    ? topDiscard.kind === 'core'
      ? CORE_IMAGES[topDiscard.coreType]
      : topDiscardDef?.image || ''
    : '';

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
    if (needsStatChoice) {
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
    if (needsStatChoice) {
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

  /** Renders circular side medallions for allied champions (flanking the central active Hero Medallion) */
  const renderFlankMedallions = (player: PlayerMatchState, isMe: boolean) => {
    const nonActive = player.team.filter((s) => s.slotId !== player.activeSlotId);
    const leftSide = nonActive.slice(0, Math.ceil(nonActive.length / 2));
    const rightSide = nonActive.slice(Math.ceil(nonActive.length / 2));

    const renderSmallMedallion = (slot: TeamChampionSlot) => {
      const ch = CHAMPIONS_BY_ID[slot.championId];
      if (!ch) return null;
      const canPick = isMe && state.phase === 'SELECT_FIGHTER' && !me.activeSlotId && myEligibleIds.has(slot.slotId);
      const medallionLabel = canPick
        ? `Combatir con ${ch.name} (${ch.baseAttack}🔥 / ${ch.baseDefense}🍃)`
        : `${ch.name} (${slot.row === 'front' ? 'Frontal' : 'Retaguardia'})${!slot.alive ? ' · Caído' : ''}`;
      return (
        <button
          key={slot.slotId}
          type="button"
          className={`ally-medallion ${slot.row} ${!slot.alive ? 'dead' : ''} ${canPick ? 'pickable' : ''}`}
          onClick={() => {
            if (canPick) onAction({ type: 'PICK_FIGHTER', slotId: slot.slotId });
            else onInspect({ kind: 'campeon', card: ch });
          }}
          title={medallionLabel}
          aria-label={medallionLabel}
        >
          <span className="ally-medallion-art">
            <img src={ch.image} alt="" />
          </span>
          <span className="ally-row-pip" aria-hidden="true">
            {canPick ? '⚔️' : slot.row === 'front' ? 'F' : 'R'}
          </span>
        </button>
      );
    };

    return {
      left: leftSide.map(renderSmallMedallion),
      right: rightSide.map(renderSmallMedallion),
    };
  };

  /** Renders Base stat badges with explicit numeric activation counters ("2", "3", etc.) directly on the Base */
  const renderBaseStatPills = (champ: ChampionCardDef | null, bd: CombatBreakdown) => {
    if (!champ) return null;
    const atkLocked = !dualMode && bd.stance === 'defensa';
    const defLocked = !dualMode && bd.stance === 'ataque';

    return (
      <div className="hero-bases-cluster">
        <div
          className={`base-stat-chip atk ${bd.redActivations > 0 ? 'activated' : ''} ${atkLocked ? 'locked' : ''}`}
          title={
            atkLocked
              ? 'Ataque inactivo en este combate'
              : `Daño Base ${bd.effectiveBaseAttack} · Activado ${bd.redActivations} vez/veces (+${bd.physicalAttack})`
          }
        >
          {atkLocked ? <Lock size={11} aria-hidden="true" /> : <Flame size={12} aria-hidden="true" />}
          <span>{bd.effectiveBaseAttack}</span>
          {bd.redActivations > 0 && (
            <span className="activation-count-orb crimson" aria-label={`Base de ataque activada ${bd.redActivations} veces`}>
              {bd.redActivations}
            </span>
          )}
        </div>

        <div
          className={`base-stat-chip def ${bd.greenActivations > 0 ? 'activated' : ''} ${defLocked ? 'locked' : ''}`}
          title={
            defLocked
              ? 'Defensa inactiva en este combate'
              : `Defensa Base ${bd.effectiveBaseDefense} · Activada ${bd.greenActivations} vez/veces (+${bd.physicalDefense})`
          }
        >
          {defLocked ? <Lock size={11} aria-hidden="true" /> : <Shield size={12} aria-hidden="true" />}
          <span>{bd.effectiveBaseDefense}</span>
          {bd.greenActivations > 0 && (
            <span className="activation-count-orb emerald" aria-label={`Base de defensa activada ${bd.greenActivations} veces`}>
              {bd.greenActivations}
            </span>
          )}
        </div>
      </div>
    );
  };

  /** Renders the 3 Champion Skill Strips (bottom-right panel style from reference image) with numeric activation counters (1, 2, 3...) */
  const renderChampionSkillStrips = (champ: ChampionCardDef | null, bd: CombatBreakdown) => {
    if (!champ) return null;
    return (
      <div className="champion-skills-rack" aria-label={`Habilidades de ${champ.name}`}>
        {champ.skills.map((sk) => {
          const count = bd.championTierCounts[sk.tier] || 0;
          return (
            <button
              key={sk.tier}
              type="button"
              className={`champ-skill-strip ${count > 0 ? 'is-active' : ''}`}
              onClick={() => onInspect({ kind: 'campeon', card: champ })}
              title={sk.text}
            >
              <span className="skill-cores-inline">
                {sk.cores.map((c, idx) => (
                  <CoreBadge key={idx} type={c} />
                ))}
              </span>
              <span className="skill-strip-text">{sk.text}</span>
              {count > 0 && (
                <span
                  className="activation-count-orb gold"
                  title={`Habilidad activada ${count} ${count === 1 ? 'vez' : 'veces'}`}
                >
                  {count}
                </span>
              )}
            </button>
          );
        })}
      </div>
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
          disabled={!isMyCombatTurn || needsStatChoice || c.hypernovaCount < 5}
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
          disabled={!isMyCombatTurn || needsStatChoice || c.arborificacionCount < 5}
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
          disabled={!isMyCombatTurn || needsStatChoice || c.velocidadDiosCount < 5}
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
          disabled={!isMyCombatTurn || needsStatChoice || c.chiveoCount < 4}
          onClick={() => onAction({ type: 'ACTIVATE_READY_COUNTER', counter: 'chiveo' })}
        >
          🐔 Chiveo {c.chiveoCount}/4
        </button>
      );
    }
    return items;
  };

  const oppFlanks = renderFlankMedallions(opp, false);
  const myFlanks = renderFlankMedallions(me, true);

  return (
    <main className="hyper-battlefield">
      {/* 1. TOP EDGE: Rival Fanned Card Backs + Rival Medallion Formation Arc */}
      <section className="battle-rival-zone">
        {opp.hand.length > 0 && (
          <div className="opp-hand-fan" aria-label={`Mano rival: ${opp.hand.length} cartas`}>
            {opp.hand.slice(0, 10).map((c, idx) => (
              <div
                key={c.uid}
                className="opp-fan-card"
                style={{
                  transform: `rotate(${(idx - (Math.min(opp.hand.length, 10) - 1) / 2) * 4}deg)`,
                }}
              >
                <img src={assetUrl('/cards/dorsos/cores.webp')} alt="" />
              </div>
            ))}
            <span className="opp-hand-count-pill">{opp.hand.length} en mano</span>
          </div>
        )}

        <div className="medallion-arc-row">
          <div className="flank-medallions">{oppFlanks.left}</div>

          {/* Rival Central Hero Medallion */}
          <div className="hero-medallion-unit">
            <div
              className={`hero-medallion opp ${
                oppBreakdown.stance === 'ataque'
                  ? 'stance-atk'
                  : oppBreakdown.stance === 'defensa'
                    ? 'stance-def'
                    : oppBreakdown.stance === 'ambos'
                      ? 'stance-both'
                      : ''
              }`}
              onClick={() => oppChamp && onInspect({ kind: 'campeon', card: oppChamp })}
              title={oppChamp ? `Ver a ${oppChamp.name}` : 'Esperando campeón rival'}
              aria-label={oppChamp ? `Ver a ${oppChamp.name}` : 'Esperando campeón rival'}
            >
              <span className="hero-medallion-art">
                <img
                  src={oppChamp ? oppChamp.image : assetUrl('/cards/dorsos/campeones.webp')}
                  className={!oppChamp ? 'is-cardback' : undefined}
                  alt=""
                />
              </span>
              <span className="hero-score-orb opp">{oppBreakdown.finalScore}</span>
            </div>
            <div className="hero-nameplate">
              <span
                className={`role-badge ${state.attackerIndex === oppIndex ? 'attacker' : 'defender'}`}
                title={state.attackerIndex === oppIndex ? 'Atacante en este combate (juega primero)' : 'Defensor en este combate'}
              >
                {state.attackerIndex === oppIndex ? (
                  <>
                    <Swords size={12} aria-hidden="true" /> Atacante
                  </>
                ) : (
                  <>
                    <Shield size={12} aria-hidden="true" /> Defensor
                  </>
                )}
              </span>
              <strong>{oppChamp ? oppChamp.name : opp.name}</strong>
              <span className="stance-mini-tag">
                {dualMode
                  ? `🔥${oppBreakdown.totalAttackScore} + 🍃${oppBreakdown.totalDefenseScore}`
                  : oppChosenStat === 'ataque'
                    ? '🔥 Ataque'
                    : oppChosenStat === 'defensa'
                      ? '🍃 Defensa'
                      : '⏳ Eligiendo'}
              </span>
            </div>
            {renderBaseStatPills(oppChamp, oppBreakdown)}
          </div>

          <div className="flank-medallions">{oppFlanks.right}</div>
        </div>
      </section>

      {/* 2. MIDDLE ARENA: [Draw Pile]  |  [Center Table Clash]  |  [Discard Pile + Turn Orb] */}
      <section className="battle-center-grid">
        {/* LEFT WING: Draw Pile (Pila de Robo — ONLY shows remaining count, non-inspectable) */}
        <aside className="pile-wing left-wing">
          <div
            className="deck-pile-frame draw-pile"
            aria-label={`Pila de Robo: ${state.elementDeck.length} cartas restantes`}
            title="Pila de Robo (solo muestra cuántas cartas quedan)"
          >
            <div className="pile-card-art">
              <img src={assetUrl('/cards/dorsos/cores.webp')} alt="" />
            </div>
            <div className="pile-count-medallion gold">{state.elementDeck.length}</div>
            <span className="pile-caption">ROBO</span>
          </div>

          {/* Persistent Status Badges */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', alignItems: 'center' }}>
            {me.counters.senueloCount > 0 && (
              <span className="badge-chip gold">🛡️ Señuelo ×{me.counters.senueloCount}</span>
            )}
            {me.counters.quemaduraActive && (
              <span className="badge-chip" style={{ borderColor: 'var(--core-ataque)', color: 'hsl(8 85% 78%)' }}>
                🔥 Quemadura ({me.counters.quemaduraCureVelocityCount}/3 ⚡)
              </span>
            )}
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ fontSize: '0.72rem', padding: '0.25rem 0.5rem' }}
              onClick={() => setLogModalOpen(true)}
            >
              <ScrollText size={13} aria-hidden="true" /> Registro ({state.combatLog.length})
            </button>
          </div>
        </aside>

        {/* CENTER CLASH BOARD: Rival Table Cards (Top) + VS Score Bar + My Table Cards (Bottom) */}
        <div className="clash-table-center stone-plate">
          {/* Rival Played Cards on Table */}
          <div className="arena-played-row opp-table" aria-label="Cartas en mesa del rival">
            {opp.tableCores.length === 0 && opp.tableAbilities.length === 0 && (
              <span className="empty-table-hint">Mesa de {opp.name} ({oppChamp?.name || 'Rival'})</span>
            )}
            {opp.tableCores.map((tc) => {
              const isRed = tc.actingAs === 'ataque';
              const targetable = Boolean(greenHandSacrificeUid && isRed);
              return (
                <div
                  key={tc.uid}
                  className={`arena-table-card ${targetable ? 'target-pulse' : ''}`}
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
                      : `${CORE_LABELS[tc.coreType]} (${CORE_COLOR_NAMES[tc.actingAs]})`
                  }
                >
                  <div className="card-frame is-core interactive">
                    <img src={CORE_IMAGES[tc.coreType]} alt={CORE_COLOR_NAMES[tc.actingAs]} />
                    {tc.coreType === 'multicore' && (
                      <span className="card-tag-overlay">{CORE_SHORT_TAGS[tc.actingAs]}</span>
                    )}
                  </div>
                </div>
              );
            })}
            {opp.tableAbilities.map((ta) => {
              const def = ABILITIES_BY_ID[ta.abilityId];
              if (!def) return null;
              const actCount = oppBreakdown.tableAbilityCounts[ta.uid] || 0;
              return (
                <div
                  key={ta.uid}
                  className="arena-table-card"
                  onClick={() => onInspect({ kind: 'habilidad', card: def })}
                >
                  <div className="card-frame interactive">
                    <img src={def.image} alt={def.name} />
                    <span className="card-tag-overlay">{def.name}</span>
                  </div>
                  {actCount > 0 && (
                    <span className="activation-count-orb gold card-corner-orb" title={`Activada ${actCount} veces`}>
                      {actCount}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Central Divider Line with Matchup & Last Log Line */}
          <div className="clash-divider-bar">
            <span className="badge-chip">
              {state.mode === 'tester' ? '🧪 TESTER' : `COMBATE #${state.roundNumber}`}
            </span>
            <span className="clash-vs-numbers">
              <strong style={{ color: 'var(--gold-bright)' }}>{myBreakdown.finalScore}</strong>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-ash)', margin: '0 0.4rem' }}>VS</span>
              <strong>{oppBreakdown.finalScore}</strong>
            </span>
            <span className="clash-latest-log">
              {state.combatLog[state.combatLog.length - 1]}
            </span>
          </div>

          {/* My Played Cards on Table */}
          <div className="arena-played-row my-table" aria-label="Tus cartas en mesa">
            {me.tableCores.length === 0 && me.tableAbilities.length === 0 && (
              <span className="empty-table-hint">
                {needsStatChoice
                  ? 'Elige abajo Ataque o Defensa para empezar a bajar tus Cores'
                  : 'Tu Mesa: cada Core que bajes activa simultáneamente tu Base y todas tus Habilidades compatibles'}
              </span>
            )}
            {me.tableCores.map((tc) => (
              <div
                key={tc.uid}
                className="arena-table-card"
                onClick={() => onInspect({ kind: 'core', coreType: tc.coreType })}
                title={`${CORE_LABELS[tc.coreType]} en mesa como ${CORE_COLOR_NAMES[tc.actingAs]}`}
              >
                <div className="card-frame is-core interactive">
                  <img src={CORE_IMAGES[tc.coreType]} alt={CORE_COLOR_NAMES[tc.actingAs]} />
                  {tc.coreType === 'multicore' && (
                    <span className="card-tag-overlay">{CORE_SHORT_TAGS[tc.actingAs]}</span>
                  )}
                </div>
              </div>
            ))}
            {me.tableAbilities.map((ta) => {
              const def = ABILITIES_BY_ID[ta.abilityId];
              if (!def) return null;
              const actCount = myBreakdown.tableAbilityCounts[ta.uid] || 0;
              return (
                <div
                  key={ta.uid}
                  className="arena-table-card"
                  onClick={() => onInspect({ kind: 'habilidad', card: def })}
                  title={`${def.name} · Activada ${actCount} ${actCount === 1 ? 'vez' : 'veces'}`}
                >
                  <div className="card-frame interactive">
                    <img src={def.image} alt={def.name} />
                    <span className="card-tag-overlay">{def.name}</span>
                  </div>
                  {actCount > 0 && (
                    <span
                      className="activation-count-orb gold card-corner-orb"
                      aria-label={`Habilidad ${def.name} activada ${actCount} veces`}
                    >
                      {actCount}
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* RIGHT WING: Interactive Discard Pile (shows count + click to inspect all discarded cards) + Circular Turn Medallion */}
        <aside className="pile-wing right-wing">
          <button
            id="btn-open-discard-pile"
            type="button"
            className="deck-pile-frame discard-pile interactive"
            onClick={() => setDiscardModalOpen(true)}
            aria-label={`Pila de Descarte: ${state.discardPile.length} cartas. Toca para verlas`}
            title="Abrir Pila de Descarte para ver todas las cartas descartadas"
          >
            <div className="pile-card-art">
              {topDiscardImg ? (
                <img src={topDiscardImg} alt="Última carta descartada" />
              ) : (
                <div className="empty-discard-slot">
                  <Eye size={18} aria-hidden="true" />
                  <span>Vacío</span>
                </div>
              )}
            </div>
            <div className="pile-count-medallion crimson">{state.discardPile.length}</div>
            <span className="pile-caption">DESCARTE · VER</span>
          </button>

          {/* Reference-style Double-Ring Turn Orb */}
          <div className={`turn-action-orb ${isMyCombatTurn ? 'my-turn' : ''}`}>
            <span className="turn-orb-status">
              {state.phase === 'SELECT_FIGHTER'
                ? 'ELIGE CAMPEÓN'
                : state.phase === 'MULLIGAN'
                  ? 'REBOBINAR'
                  : isMyCombatTurn
                    ? 'TU TURNO'
                    : 'TURNO RIVAL'}
            </span>
            {isTimerEnabled ? (
              <span
                className="turn-timer-pill"
                style={{
                  color: isMyActionWindow && turnSecondsLeft <= 10 ? 'hsl(6 90% 72%)' : 'var(--gold-bright)',
                  fontWeight: 800,
                  fontSize: '0.78rem',
                }}
              >
                {isMyActionWindow ? `⏱️ ${turnSecondsLeft}s` : `⏱️ ${configuredTurnSeconds}s`}
              </span>
            ) : (
              <span className="turn-orb-sub">⏳ Libre</span>
            )}
            <span className="turn-orb-sub">{me.hand.length} en mano</span>
            {state.phase === 'COMBAT_TURN' && (
              <button
                id="btn-end-subturn"
                type="button"
                className="btn btn-gold btn-sm"
                style={{ marginTop: 4, fontSize: '0.72rem', padding: '0.3rem 0.55rem' }}
                disabled={!isMyCombatTurn}
                onClick={() => onAction({ type: 'END_COMBAT_SUBTURN' })}
              >
                <SkipForward size={13} aria-hidden="true" />
                {state.actionsTakenThisTurn > 0 ? 'Terminar' : 'Pasar'}
              </button>
            )}
          </div>

          {onSendEmoji && (
            <div style={{ display: 'flex', gap: '0.25rem', flexWrap: 'wrap', justifyContent: 'center', maxInlineSize: '9.5rem' }}>
              {[
                { label: 'Fuego', value: '🔥' },
                { label: 'Risa a carcajadas', value: '🤣' },
                { label: 'Llorando', value: '😭' },
                { label: 'Chill', value: '🤙 Chill' },
                { label: 'Hurry', value: '⏳ Hurry!' },
                { label: 'Sorprendido', value: '😲' },
              ].map((em) => (
                <button
                  key={em.value}
                  type="button"
                  className="btn btn-sm btn-ghost"
                  style={{ padding: '0.2rem 0.42rem', fontSize: '0.76rem' }}
                  onClick={() => onSendEmoji(em.value)}
                  aria-label={`Enviar ${em.label}`}
                  title={em.label}
                >
                  {em.value}
                </button>
              ))}
            </div>
          )}
        </aside>
      </section>

      {/* 3. BOTTOM ZONE: My Medallion Formation Arc + Active Champion Skill Strips + Fanned Hand */}
      <section className="battle-player-zone">
        <div className="player-arc-and-skills">
          <div className="medallion-arc-row">
            <div className="flank-medallions">{myFlanks.left}</div>

            {/* My Central Hero Medallion */}
            <div className="hero-medallion-unit">
              <div
                className={`hero-medallion me ${
                  myBreakdown.stance === 'ataque'
                    ? 'stance-atk'
                    : myBreakdown.stance === 'defensa'
                      ? 'stance-def'
                      : myBreakdown.stance === 'ambos'
                        ? 'stance-both'
                        : ''
                }`}
                onClick={() => myChamp && onInspect({ kind: 'campeon', card: myChamp })}
                title={myChamp ? `Inspeccionar a ${myChamp.name}` : 'Selecciona a tu campeón'}
                aria-label={myChamp ? `Inspeccionar a ${myChamp.name}` : 'Selecciona a tu campeón'}
              >
                <span className="hero-medallion-art">
                  <img
                    src={myChamp ? myChamp.image : assetUrl('/cards/dorsos/campeones.webp')}
                    className={!myChamp ? 'is-cardback' : undefined}
                    alt=""
                  />
                </span>
                <span className="hero-score-orb me">{myBreakdown.finalScore}</span>
              </div>
              <div className="hero-nameplate">
                <span
                  className={`role-badge ${state.attackerIndex === myIndex ? 'attacker' : 'defender'}`}
                  title={state.attackerIndex === myIndex ? 'Eres Atacante en este combate (juegas primero)' : 'Eres Defensor en este combate'}
                >
                  {state.attackerIndex === myIndex ? (
                    <>
                      <Swords size={12} aria-hidden="true" /> Atacante
                    </>
                  ) : (
                    <>
                      <Shield size={12} aria-hidden="true" /> Defensor
                    </>
                  )}
                </span>
                <strong style={{ color: 'var(--gold-bright)' }}>{myChamp ? myChamp.name : me.name}</strong>
                <span className="stance-mini-tag">
                  {dualMode
                    ? `🔥${myBreakdown.totalAttackScore} + 🍃${myBreakdown.totalDefenseScore}${
                        myBreakdown.buffPool > 0
                          ? ` + ✨${myBreakdown.buffPool}`
                          : myBreakdown.buffPool < 0
                            ? ` - ✨${Math.abs(myBreakdown.buffPool)}`
                            : ''
                      }`
                    : myChosenStat === 'ataque'
                      ? '🔥 Juegas ATAQUE'
                      : myChosenStat === 'defensa'
                        ? '🍃 Juegas DEFENSA'
                        : '⏳ Elige Ataque/Defensa'}
                </span>
              </div>
              {renderBaseStatPills(myChamp, myBreakdown)}
            </div>

            <div className="flank-medallions">{myFlanks.right}</div>
          </div>

          {/* Right-hand 3 Champion Skill Strips with numeric activation badges (1, 2, 3...) */}
          {renderChampionSkillStrips(myChamp, myBreakdown)}
        </div>

        {/* Phase-specific Bottom Dock */}
        {state.phase === 'SELECT_FIGHTER' && (
          <div className="stone-plate hand-dock" style={{ textAlign: 'center', padding: '0.8rem' }}>
            {!me.activeSlotId ? (
              <>
                <strong style={{ color: 'var(--gold-bright)', fontSize: '0.96rem' }}>
                  <Swords size={16} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} aria-hidden="true" />
                  Toca uno de tus campeones iluminados (o elige aquí) para el Combate #{state.roundNumber}:
                </strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.5rem', marginTop: '0.45rem' }}>
                  {myEligibleFighters.map((slot) => {
                    const ch = CHAMPIONS_BY_ID[slot.championId];
                    return (
                      <button
                        key={slot.slotId}
                        type="button"
                        className="btn btn-gold btn-sm"
                        onClick={() => onAction({ type: 'PICK_FIGHTER', slotId: slot.slotId })}
                      >
                        {ch?.name} ({ch?.baseAttack}🔥 / {ch?.baseDefense}🍃)
                      </button>
                    );
                  })}
                </div>
              </>
            ) : (
              <span style={{ color: 'var(--gold-bright)', fontWeight: 600 }}>
                Combatirás con {myChamp?.name}. Esperando a {opp.name}...
              </span>
            )}
          </div>
        )}

        {state.phase === 'MULLIGAN' && (
          <div className="stone-plate hand-dock">
            <div className="hand-controls-bar">
              <div>
                <strong style={{ color: 'var(--gold-bright)', fontSize: '0.92rem' }}>
                  Fase de Rebobinado — Marca las cartas que quieras cambiar (1 intento)
                </strong>
              </div>
              {!me.mulliganDone ? (
                <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                  <button
                    id="btn-keep-hand"
                    type="button"
                    className="btn btn-sm"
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
                    className="btn btn-gold btn-sm"
                    disabled={mulliganSelected.length === 0}
                    onClick={handleConfirmMulligan}
                  >
                    <RotateCcw size={14} aria-hidden="true" /> Rebobinar ({mulliganSelected.length})
                  </button>
                </div>
              ) : (
                <span className="badge-chip online">Esperando a que {opp.name} rebobine...</span>
              )}
            </div>

            <div className="hand-scroller">
              {me.hand.map((card) => {
                const isMarked = mulliganSelected.includes(card.uid);
                const def = card.kind === 'habilidad' ? ABILITIES_BY_ID[card.abilityId] : null;
                const img = card.kind === 'core' ? CORE_IMAGES[card.coreType] : def?.image || '';
                const label = card.kind === 'core' ? CORE_COLOR_NAMES[card.coreType] : def?.name || '';
                return (
                  <div key={card.uid} className="hand-card-slot">
                    <div
                      className={`card-frame interactive ${card.kind === 'core' ? 'is-core' : ''} ${isMarked ? 'selected' : ''}`}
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
          </div>
        )}

        {state.phase === 'COMBAT_TURN' && (
          <div className="stone-plate hand-dock">
            {/* Single-Stat Choice Banner (only when !dualMode and not yet chosen) */}
            {needsStatChoice && (
              <div
                style={{
                  padding: '0.55rem 0.75rem',
                  borderRadius: 'var(--radius-sm)',
                  background: statPromptPulse ? 'hsl(38 55% 22%)' : 'hsl(34 30% 13%)',
                  border: `1.5px solid ${statPromptPulse ? 'var(--gold-bright)' : 'var(--gold-primary)'}`,
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.5rem',
                }}
              >
                <strong style={{ color: 'var(--gold-bright)', fontSize: '0.88rem' }}>
                  Elige tu única estadística para este combate:
                </strong>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  <button
                    id="btn-choose-ataque"
                    type="button"
                    className="btn btn-crimson btn-sm"
                    onClick={() => onAction({ type: 'CHOOSE_COMBAT_STAT', stat: 'ataque' })}
                  >
                    <Flame size={14} aria-hidden="true" /> Jugar con ATAQUE ({myBreakdown.effectiveBaseAttack})
                  </button>
                  <button
                    id="btn-choose-defensa"
                    type="button"
                    className="btn btn-emerald btn-sm"
                    onClick={() => onAction({ type: 'CHOOSE_COMBAT_STAT', stat: 'defensa' })}
                  >
                    <Shield size={14} aria-hidden="true" /> Jugar con DEFENSA ({myBreakdown.effectiveBaseDefense})
                  </button>
                </div>
              </div>
            )}

            <div className="hand-controls-bar">
              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.45rem' }}>
                <span style={{ fontSize: '0.83rem', fontWeight: 700, color: isMyCombatTurn ? 'var(--gold-bright)' : 'var(--text-sand)' }}>
                  {!isMyCombatTurn
                    ? `Turno de ${opp.name}...`
                    : needsStatChoice
                      ? 'Primero elige Ataque o Defensa arriba'
                      : dualMode
                        ? '🔥+🍃 Modo Ataque y Defensa: ambas estadísticas suman'
                        : `Tu Mano (${myChosenStat === 'ataque' ? '🔥 ATAQUE' : '🍃 DEFENSA'})`}
                </span>
                {renderCountersButtons()}
                {greenHandSacrificeUid && (
                  <button
                    type="button"
                    className="btn btn-sm btn-crimson"
                    onClick={() => setGreenHandSacrificeUid(null)}
                  >
                    Toca la Roja rival en mesa a eliminar (Cancelar)
                  </button>
                )}
              </div>
            </div>

            <div className="hand-scroller">
              {me.hand.length === 0 && (
                <div style={{ padding: '0.6rem', fontSize: '0.83rem', color: 'var(--text-ash)' }}>
                  Sin cartas restantes en tu mano.
                </div>
              )}
              {me.hand.map((card) => {
                const def = card.kind === 'habilidad' ? ABILITIES_BY_ID[card.abilityId] : null;
                const img = card.kind === 'core' ? CORE_IMAGES[card.coreType] : def?.image || '';
                const label = card.kind === 'core' ? CORE_COLOR_NAMES[card.coreType] : def?.name || '';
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
                      className={`card-frame interactive ${card.kind === 'core' ? 'is-core' : ''}`}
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
                        <Search size={11} aria-hidden="true" />
                      </button>
                    </div>

                    {card.kind === 'core' ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <button
                          type="button"
                          className={`btn btn-sm ${card.coreType === 'multicore' ? 'btn-gold' : ''}`}
                          style={{ padding: '0.25rem 0.35rem', fontSize: '0.71rem' }}
                          disabled={!isMyCombatTurn}
                          onClick={() => handlePlayHandCard(card)}
                        >
                          {card.coreType === 'multicore' ? '🟣 Elegir Color' : 'Bajar'}
                        </button>
                        {canEliminateEnemyRedWithGreen && (
                          <button
                            type="button"
                            className="btn btn-sm btn-emerald"
                            style={{ padding: '0.22rem 0.3rem', fontSize: '0.66rem' }}
                            onClick={() => handleEliminateRedFromHand(card.uid)}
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
                          style={{ flex: 1, padding: '0.25rem 0.32rem', fontSize: '0.7rem' }}
                          disabled={!isMyCombatTurn || !abilityCheck.ok}
                          onClick={() => handlePlayHandCard(card)}
                          title={abilityCheck.reason}
                        >
                          <Sparkles size={11} aria-hidden="true" /> Activar
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-ghost"
                          style={{ padding: '0.25rem 0.32rem' }}
                          disabled={!isMyCombatTurn}
                          onClick={() => {
                            if (needsStatChoice) {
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
          </div>
        )}
      </section>

      {/* MODAL 1: Pila de Descarte Interactiva */}
      <ModalDialog
        open={discardModalOpen}
        title={`Pila de Descarte (${state.discardPile.length} cartas descartadas)`}
        onClose={() => setDiscardModalOpen(false)}
      >
        {state.discardPile.length === 0 ? (
          <p style={{ margin: 0, color: 'var(--text-sand)', fontSize: '0.9rem' }}>
            Todavía no hay cartas en la Pila de Descarte.
          </p>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(6.6rem, 1fr))',
              gap: '0.6rem',
            }}
          >
            {[...state.discardPile].reverse().map((card, idx) => {
              const def = card.kind === 'habilidad' ? ABILITIES_BY_ID[card.abilityId] : null;
              const img = card.kind === 'core' ? CORE_IMAGES[card.coreType] : def?.image || '';
              const label = card.kind === 'core' ? CORE_COLOR_NAMES[card.coreType] : def?.name || '';
              return (
                <button
                  key={`${card.uid}_${idx}`}
                  type="button"
                  className={`card-frame interactive ${card.kind === 'core' ? 'is-core' : ''}`}
                  style={{ padding: 0, textAlign: 'left' }}
                  onClick={() => {
                    if (card.kind === 'core') onInspect({ kind: 'core', coreType: card.coreType });
                    else if (def) onInspect({ kind: 'habilidad', card: def });
                  }}
                >
                  <img src={img} alt={label} loading="lazy" />
                  <span className="card-tag-overlay">{label}</span>
                </button>
              );
            })}
          </div>
        )}
      </ModalDialog>

      {/* MODAL 2: Registro Completo del Combate */}
      <ModalDialog
        open={logModalOpen}
        title="Registro del Combate"
        onClose={() => setLogModalOpen(false)}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem', fontSize: '0.86rem', color: 'var(--text-sand)' }}>
          {[...state.combatLog].reverse().map((entry, idx) => (
            <div key={idx} className="skill-detail-box" style={{ marginBottom: 0, padding: '0.45rem 0.65rem' }}>
              {entry}
            </div>
          ))}
        </div>
      </ModalDialog>

      {/* MODAL 3: Carta Morada (Multicore) — Exact Official Color & Icon Matching */}
      <ModalDialog
        open={Boolean(multicoreModalUid)}
        title="Carta Morada (Multicore) — Selecciona Color o Función"
        onClose={() => setMulticoreModalUid(null)}
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <p style={{ margin: 0, fontSize: '0.88rem', color: 'var(--text-sand)' }}>
            Elige con qué color bajar esta carta a tu mesa, o úsala directamente para eliminar una Roja rival:
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(14rem, 1fr))', gap: '0.55rem' }}>
            {MULTICORE_OPTIONS.map((cType) => {
              let subtitle = 'Aplica en mesa para todas tus combinaciones de este color';
              if (cType === 'multicore') {
                subtitle = 'Queda como Morado (Multicore) para habilidades que pidan cubo Morado';
              } else if (cType === 'ataque') {
                subtitle =
                  dualMode || myChosenStat === 'ataque'
                    ? `Suma +1 activación a tu Base de Ataque (+${myBreakdown.effectiveBaseAttack}) y cuenta como Rojo`
                    : 'Baja como Rojo solo para combinaciones (juegas con Defensa)';
              } else if (cType === 'defensa') {
                subtitle =
                  dualMode || myChosenStat === 'defensa'
                    ? `Suma +1 activación a tu Base de Defensa (+${myBreakdown.effectiveBaseDefense}) y cuenta como Verde`
                    : 'Baja como Verde solo para combinaciones (juegas con Ataque)';
              }

              return (
                <button
                  key={cType}
                  type="button"
                  className="btn"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'flex-start',
                    textAlign: 'left',
                    padding: '0.55rem 0.75rem',
                    gap: '0.65rem',
                  }}
                  onClick={() => {
                    if (multicoreModalUid) {
                      onAction({ type: 'PLAY_CORE', cardUid: multicoreModalUid, actingAs: cType });
                    }
                    setMulticoreModalUid(null);
                  }}
                >
                  <img
                    src={CORE_IMAGES[cType]}
                    alt=""
                    style={{ inlineSize: '2.35rem', aspectRatio: '5/7', borderRadius: 4, objectFit: 'cover', flex: '0 0 auto' }}
                  />
                  <span style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', fontWeight: 700 }}>
                      <CoreBadge type={cType} /> {CORE_COLOR_NAMES[cType]}
                    </span>
                    <span style={{ fontSize: '0.73rem', color: 'var(--text-sand)', fontWeight: 400 }}>{subtitle}</span>
                  </span>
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
                    {rc.coreType === 'multicore' ? 'Morada (Roja)' : 'Roja'} Rival #{idx + 1} (ambas al descarte)
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </ModalDialog>

      {/* MODAL 4: Premonición / Prestidigitación */}
      <ModalDialog
        open={Boolean(abilityChoiceModal)}
        title={`${abilityChoiceModal?.name || 'Habilidad'} — Selecciona un Tipo de Core`}
        onClose={() => setAbilityChoiceModal(null)}
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(11rem, 1fr))', gap: '0.55rem' }}>
          {MULTICORE_OPTIONS.map((cType) => (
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
              <CoreBadge type={cType} /> {CORE_COLOR_NAMES[cType]}
            </button>
          ))}
        </div>
      </ModalDialog>

      {/* MODAL 5: Resultado del Combate */}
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
                {state.lastResolution.p0ChampionName} ({state.lastResolution.p0Score}) VS{' '}
                {state.lastResolution.p1ChampionName} ({state.lastResolution.p1Score})
              </div>
              <p style={{ margin: '0.45rem 0 0', fontWeight: 600 }}>
                {state.lastResolution.eliminatedSlotInfo}
              </p>
            </div>
          </div>
        )}
      </ModalDialog>

      {/* MODAL 6: Fin del Duelo / Fin de Simulación Tester */}
      <ModalDialog
        open={state.phase === 'GAME_OVER'}
        title={state.mode === 'tester' ? '🧪 Fin de la Simulación Tester' : '¡Fin del Duelo Hypercore!'}
        allowLightDismiss={false}
        onClose={() => {}}
        footer={
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.55rem' }}>
            {state.mode === 'tester' && onExitToLobby ? (
              <button
                id="btn-back-tester"
                type="button"
                className="btn btn-gold"
                onClick={onExitToLobby}
              >
                <FlaskConical size={16} aria-hidden="true" /> Configurar Otro Test
              </button>
            ) : (
              <button
                id="btn-rematch"
                type="button"
                className="btn btn-gold"
                onClick={() => onAction({ type: 'REMATCH' })}
              >
                <Trophy size={16} aria-hidden="true" /> Jugar Revancha
              </button>
            )}
          </div>
        }
      >
        <div style={{ textAlign: 'center', padding: '1rem 0.5rem' }}>
          <Trophy size={46} color="var(--gold-bright)" style={{ margin: '0 auto 0.65rem' }} aria-hidden="true" />
          <h2 style={{ fontSize: '1.4rem', color: 'var(--gold-bright)', marginBottom: '0.45rem' }}>
            {state.winnerPlayerIndex === myIndex
              ? '¡VICTORIA!'
              : `Victoria de ${opp.name}`}
          </h2>
          {state.lastResolution && (
            <p style={{ margin: '0 0 0.4rem', fontWeight: 700, color: 'var(--text-ivory)' }}>
              {state.lastResolution.p0ChampionName} ({state.lastResolution.p0Score}) VS{' '}
              {state.lastResolution.p1ChampionName} ({state.lastResolution.p1Score})
            </p>
          )}
          <p style={{ margin: 0, color: 'var(--text-sand)' }}>
            {state.mode === 'tester'
              ? 'Simulación de 1 combate normal completada.'
              : `Duelo finalizado tras ${state.roundNumber} combate(s).`}
          </p>
        </div>
      </ModalDialog>
    </main>
  );
};
