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
  /** Chosen color/element when playing a Multicore (defaults to coreType for standard cores) */
  actingAs: CoreType;
  image: string;
}

export interface PlayedAbility {
  uid: string;
  abilityId: string;
  choiceMeta?: string;
}

export interface TeamChampionSlot {
  slotId: string;
  championId: string;
  row: 'front' | 'back';
  alive: boolean;
  /** Permanent modifications applied to this champion across fights (e.g. Grito de guerra, Sonata del alba) */
  permAttackBonus: number;
  permDefenseBonus: number;
  permBaseAttackDelta: number;
  permBaseDefenseDelta: number;
  /** One-fight buff granted by effects like Sonata del alba / Flor de loto */
  nextFightBuff: number;
  /** Status tags on this slot ('inmunidad', etc.) */
  statuses: string[];
}

export interface PersistentCounters {
  hypernovaActive: boolean;
  hypernovaCount: number;
  arborificacionActive: boolean;
  arborificacionCount: number;
  velocidadDiosActive: boolean;
  velocidadDiosCount: number;
  chiveoActive: boolean;
  chiveoCount: number;
  quemaduraActive: boolean;
  quemaduraCureVelocityCount: number;
  sonataActive: boolean;
  sonataSeenCores: CoreType[];
  senueloCount: number;
}

export interface CombatModifiers {
  bonusAttack: number;
  bonusDefense: number;
  bonusBuff: number;
  baseAttackDelta: number;
  baseDefenseDelta: number;
  /** Single stat chosen by the player to activate for this combat ('ataque' or 'defensa', null until chosen). Ignored when dualAttackDefense is enabled. */
  chosenStat: 'ataque' | 'defensa' | null;
  /** 'ataque' | 'defensa': which pool the player directs their Buff points into */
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
  /** Champions dealt at match start (10 normally) */
  dealtChampionIds: string[];
  /** Chosen champions arranged in front & back rows (5 in normal mode, 10 in extended 10v10 mode) */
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

/** Customizable Match Rules (Normal vs Custom vs Tester) */
export interface MatchSettings {
  isCustom: boolean;
  isTester?: boolean;
  /** Optional custom list of >= 20 champion IDs (if empty/null, uses all champions from selectedExpansions) */
  customChampionIds: string[];
  /** 'all' = all abilities from selectedExpansions, 'none' = 0 ability cards in deck, 'count' = random N abilities, 'custom' = exact customAbilityIds */
  abilityMode: 'all' | 'none' | 'count' | 'custom';
  abilityCount: number;
  customAbilityIds: string[];
  /** false = 5 vs 5 champions (dealt 10, pick 5); true = Extended 10 vs 10 champions (dealt 10, arrange all 10) */
  extended10v10: boolean;
  /** Cards drawn at the start of each combat (and tiebreaker): 5 to 10 (default 5) */
  cardsPerCombat: number;
  /** false = Normal (pick ONLY Attack OR Defense); true = Attack & Defense active simultaneously and summed together */
  dualAttackDefense: boolean;
  /** Seconds per turn for each player (default 60; 0 = unlimited / Tiempo libre) */
  turnTimerSeconds?: number;
}

export interface TesterSetupConfig {
  myChampionId: string;
  botChampionId: string | 'random';
  handItems: ({ kind: 'core'; coreType: CoreType } | { kind: 'habilidad'; abilityId: string })[];
  fillRandomToFive: boolean;
}

export interface ActivatedSkillEntry {
  source: string;
  text: string;
  effectSummary: string;
  activations: number;
  tier?: 1 | 2 | 3;
  abilityUid?: string;
}

export interface CombatBreakdown {
  stance: 'ataque' | 'defensa' | 'ambos' | null;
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
  /** Activation count (0, 1, 2, 3...) for each of the active champion's 3 tiers */
  championTierCounts: Record<1 | 2 | 3, number>;
  /** Activation count (0, 1, 2, 3...) for each PlayedAbility uid on this player's table */
  tableAbilityCounts: Record<string, number>;
  activatedSkills: ActivatedSkillEntry[];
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
  mode: 'multiplayer' | 'ai' | 'tester';
  selectedExpansions: ExpansionId[];
  settings: MatchSettings;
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
  /** Remaining unused champions in the Champion Deck */
  championDeckIds: string[];
  /** Main Element Deck (125 cores + configured abilities) */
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
  | { type: 'SET_MATCH_SETTINGS'; settings: MatchSettings }
  | { type: 'SET_PLAYER_NAME'; name: string }
  | { type: 'START_MATCH' }
  | { type: 'START_TESTER_COMBAT'; config: TesterSetupConfig }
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
