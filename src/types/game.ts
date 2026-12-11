export type CoreType = 'ataque' | 'defensa' | 'inteligencia' | 'velocidad' | 'multicore';
export type ConcreteCoreType = 'ataque' | 'defensa' | 'inteligencia' | 'velocidad';
export type ExpansionId = 'exp1' | 'exp2' | 'exp3' | 'exp4';

export interface ChampionSkill {
  tier: 1 | 2 | 3;
  cores: CoreType[];
  text: string;
}

export interface ChampionCardDef {
  id: string;
  expansionId: ExpansionId;
  cardType: 'campeon';
  name: string;
  editionNumber: string;
  image: string;
  baseAttack: number;
  baseDefense: number;
  skills: ChampionSkill[];
}

export interface AbilityCardDef {
  id: string;
  expansionId: ExpansionId;
  cardType: 'habilidad';
  name: string;
  editionNumber: string;
  image: string;
  cores: CoreType[];
  text: string;
}

export type CatalogCardDef = ChampionCardDef | AbilityCardDef;

export interface DeckCoreCard {
  uid: string;
  kind: 'core';
  coreType: CoreType;
  image: string;
}

export interface DeckAbilityCard {
  uid: string;
  kind: 'habilidad';
  abilityId: string;
}

export type ElementCard = DeckCoreCard | DeckAbilityCard;

export interface PlayedCore {
  uid: string;
  coreType: CoreType;
  /** When coreType === 'multicore', player picks which core it acts as (or 'multicore' wildcard) */
  actingAs: CoreType;
  image: string;
}

export interface PlayedAbility {
  uid: string;
  abilityId: string;
  /** Optional chosen target or choice metadata */
  choiceMeta?: string;
}

export interface TeamChampionSlot {
  slotId: string;
  championId: string;
  row: 'front' | 'back';
  alive: boolean;
  /** Permanent bonus attack accumulated via Grito de guerra or permanent buffs */
  permAttackBonus: number;
  permDefenseBonus: number;
  permBaseAttackDelta: number;
  permBaseDefenseDelta: number;
  /** Sonata del alba or single-fight team buff remaining */
  nextFightBuff: number;
  /** Poison / bleed / burn / status effects */
  statuses: string[];
}

export interface PersistentCounters {
  /** Hypernova: 5 [inteligencia] by owner -> +8000 damage once ready (resets on deck reshuffle) */
  hypernovaActive: boolean;
  hypernovaCount: number;
  /** Arborificación: 5 [defensa] played by opponent -> eliminate 1 enemy champion (resets on deck reshuffle) */
  arborificacionActive: boolean;
  arborificacionCount: number;
  /** Velocidad de dios: 5 [velocidad] by owner -> perfect evasion for 1 combat */
  velocidadDiosActive: boolean;
  velocidadDiosCount: number;
  /** Chiveo / magia chivética: 4 [multicore] by both players -> halve enemy active score for 1 combat */
  chiveoActive: boolean;
  chiveoCount: number;
  /** Quemadura (from Erupción): -1500 defense to all champions until player puts 3 [velocidad] on table */
  quemaduraActive: boolean;
  quemaduraCureVelocityCount: number;
  /** Sonata del alba tracker: cores collected across game */
  sonataActive: boolean;
  sonataSeenCores: CoreType[];
  /** Señuelo decoy protecting 1 champion from elimination */
  senueloCount: number;
}

export interface CombatModifiers {
  bonusAttack: number;
  bonusDefense: number;
  bonusBuff: number;
  baseAttackDelta: number;
  baseDefenseDelta: number;
  /** Single stat chosen by the player to activate for this combat ('ataque' or 'defensa', null until chosen) */
  chosenStat: 'ataque' | 'defensa' | null;
  /** 'ataque' | 'defensa': which pool the player directs their Buff points into (mirrors chosenStat) */
  buffTarget: 'ataque' | 'defensa';
  /** Number of enemy red cores annulled this combat (triggers Cortar combo) */
  combosInterrupted: number;
  /** Number of abilities discarded / sacrificed this combat */
  abilitiesDiscarded: number;
  /** Special combat flags */
  shieldBrokenOnEnemy: boolean;
  antiMagicActive: boolean;
  furiaOnEnemy: boolean;
  perfectEvasion: boolean;
  halveEnemyScore: boolean;
  reflectPhysicalEnemy: boolean;
  counterAttackPerEnemySkill: number;
  blindAbsorbEnemy: number;
  disabledEnemyCore: CoreType | null;
  disabledEnemySkillTier: number | null;
  keepHandAfterCombat: boolean;
  bodySwappedWithEnemy: boolean;
}

export interface PlayerMatchState {
  index: 0 | 1;
  name: string;
  isAi?: boolean;
  /** 10 champions dealt at match start */
  dealtChampionIds: string[];
  /** 5 chosen champions arranged in front & back rows */
  team: TeamChampionSlot[];
  formationReady: boolean;
  /** Selected slotId for current 1v1 duel */
  activeSlotId: string | null;
  /** Current hand of Element cards */
  hand: ElementCard[];
  mulliganDone: boolean;
  frozenMulligan: boolean;
  /** Cards currently placed on table during this 1v1 combat */
  tableCores: PlayedCore[];
  tableAbilities: PlayedAbility[];
  combatMods: CombatModifiers;
  counters: PersistentCounters;
}

export type MatchPhase =
  | 'LOBBY'
  | 'DRAFT_FORMATION'
  | 'SELECT_FIGHTER'
  | 'MULLIGAN'
  | 'COMBAT_TURN'
  | 'COMBAT_RESULT'
  | 'GAME_OVER';

export interface CombatBreakdown {
  stance: 'ataque' | 'defensa' | null;
  effectiveBaseAttack: number;
  effectiveBaseDefense: number;
  redActivations: number;
  greenActivations: number;
  physicalAttack: number;
  physicalDefense: number;
  magicalAttack: number;
  magicalDefense: number;
  buffPool: number;
  totalAttackScore: number;
  totalDefenseScore: number;
  finalScore: number;
  activatedSkills: { source: string; text: string; effectSummary: string }[];
}

export interface CombatResolutionSummary {
  roundNumber: number;
  p0ChampionName: string;
  p1ChampionName: string;
  p0Score: number;
  p1Score: number;
  p0Breakdown: CombatBreakdown;
  p1Breakdown: CombatBreakdown;
  winnerIndex: 0 | 1 | 'TIE';
  eliminatedSlotInfo?: string;
  notes: string[];
}

export interface MatchState {
  roomCode: string;
  mode: 'multiplayer' | 'ai';
  selectedExpansions: ExpansionId[];
  phase: MatchPhase;
  roundNumber: number;
  /** Which player is Attacker (goes first) in the current combat; alternates every combat */
  attackerIndex: 0 | 1;
  /** Whose turn it currently is during COMBAT_TURN */
  turnPlayerIndex: 0 | 1;
  /** How many actions the current turn player has taken in their current sub-turn */
  actionsTakenThisTurn: number;
  /** Increments when a player ends turn with 0 cards played; 2 consecutive 0-play turns ends combat */
  consecutivePasses: number;
  /** Remaining unused champions in the Champion Deck (for extra summons like Ritual Oscuro) */
  championDeckIds: string[];
  /** Main Element Deck (125 cores + 1 copy of each ability from chosen expansions) */
  elementDeck: ElementCard[];
  discardPile: ElementCard[];
  reshuffleCount: number;
  players: [PlayerMatchState, PlayerMatchState];
  combatLog: string[];
  lastResolution: CombatResolutionSummary | null;
  winnerPlayerIndex: 0 | 1 | null;
  stateVersion: number;
}

export type PlayerAction =
  | { type: 'SET_EXPANSIONS'; expansions: ExpansionId[] }
  | { type: 'SET_PLAYER_NAME'; name: string }
  | { type: 'START_MATCH' }
  | {
      type: 'SUBMIT_FORMATION';
      frontIds: string[];
      backIds: string[];
    }
  | { type: 'PICK_FIGHTER'; slotId: string }
  | { type: 'DO_MULLIGAN'; discardUids: string[] }
  | { type: 'CHOOSE_COMBAT_STAT'; stat: 'ataque' | 'defensa' }
  | {
      type: 'PLAY_CORE';
      cardUid: string;
      actingAs?: CoreType;
    }
  | {
      type: 'SACRIFICE_GREEN_ANNUL_RED';
      myGreenCardUid: string;
      enemyRedTableUid: string;
    }
  | {
      type: 'PLAY_ABILITY';
      cardUid: string;
      targetMeta?: string;
    }
  | {
      type: 'DISCARD_HAND_ABILITY_FOR_BUFF';
      cardUid: string;
    }
  | {
      type: 'SET_BUFF_TARGET';
      target: 'ataque' | 'defensa';
    }
  | { type: 'ACTIVATE_READY_COUNTER'; counter: 'hypernova' | 'arborificacion' | 'velocidadDios' | 'chiveo'; targetSlotId?: string }
  | { type: 'END_COMBAT_SUBTURN' }
  | { type: 'ACKNOWLEDGE_COMBAT_RESULT' }
  | { type: 'REMATCH' };
