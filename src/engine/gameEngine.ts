import { ABILITIES_BY_ID, ABILITIES_CATALOG, CHAMPIONS_BY_ID, CHAMPIONS_CATALOG } from '../data/catalog';
import { CORE_IMAGES } from '../components/CoreIcons';
import type {
  ActivatedSkillEntry,
  CombatBreakdown,
  CombatModifiers,
  CoreType,
  ElementCard,
  ExpansionId,
  MatchSettings,
  MatchState,
  PersistentCounters,
  PlayedCore,
  PlayerAction,
  PlayerMatchState,
  TeamChampionSlot,
} from '../types/game';

const ALL_CORE_TYPES: CoreType[] = ['ataque', 'defensa', 'inteligencia', 'velocidad', 'multicore'];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function createDefaultMatchSettings(): MatchSettings {
  return {
    isCustom: false,
    isTester: false,
    customChampionIds: [],
    abilityMode: 'all',
    abilityCount: 80,
    customAbilityIds: [],
    extended10v10: false,
    cardsPerCombat: 5,
    dualAttackDefense: false,
    turnTimerSeconds: 60,
  };
}

export function createEmptyCombatMods(): CombatModifiers {
  return {
    bonusAttack: 0,
    bonusDefense: 0,
    bonusBuff: 0,
    baseAttackDelta: 0,
    baseDefenseDelta: 0,
    chosenStat: null,
    buffTarget: 'ataque',
    combosInterrupted: 0,
    abilitiesDiscarded: 0,
    shieldBrokenOnEnemy: false,
    antiMagicActive: false,
    furiaOnEnemy: false,
    perfectEvasion: false,
    halveEnemyScore: false,
    reflectPhysicalEnemy: false,
    counterAttackPerEnemySkill: 0,
    blindAbsorbEnemy: 0,
    disabledEnemyCore: null,
    disabledEnemySkillTier: null,
    keepHandAfterCombat: false,
    bodySwappedWithEnemy: false,
  };
}

export function createEmptyCounters(): PersistentCounters {
  return {
    hypernovaActive: false,
    hypernovaCount: 0,
    arborificacionActive: false,
    arborificacionCount: 0,
    velocidadDiosActive: false,
    velocidadDiosCount: 0,
    chiveoActive: false,
    chiveoCount: 0,
    quemaduraActive: false,
    quemaduraCureVelocityCount: 0,
    sonataActive: false,
    sonataSeenCores: [],
    senueloCount: 0,
  };
}

export function createEmptyPlayer(index: 0 | 1, name: string, isAi = false): PlayerMatchState {
  return {
    index,
    name,
    isAi,
    dealtChampionIds: [],
    team: [],
    formationReady: false,
    activeSlotId: null,
    hand: [],
    mulliganDone: false,
    frozenMulligan: false,
    tableCores: [],
    tableAbilities: [],
    combatMods: createEmptyCombatMods(),
    counters: createEmptyCounters(),
  };
}

export function createInitialMatchState(opts: {
  roomCode: string;
  mode: 'multiplayer' | 'ai' | 'tester';
  hostName?: string;
  guestName?: string;
  expansions?: ExpansionId[];
  settings?: MatchSettings;
}): MatchState {
  const isBot = opts.mode === 'ai' || opts.mode === 'tester';
  return {
    roomCode: opts.roomCode,
    mode: opts.mode,
    selectedExpansions: opts.expansions && opts.expansions.length > 0 ? opts.expansions : ['exp1', 'exp2', 'exp3', 'exp4'],
    settings: opts.settings ? structuredClone(opts.settings) : createDefaultMatchSettings(),
    phase: 'LOBBY',
    roundNumber: 1,
    attackerIndex: 0,
    turnPlayerIndex: 0,
    actionsTakenThisTurn: 0,
    consecutivePasses: 0,
    championDeckIds: [],
    elementDeck: [],
    discardPile: [],
    reshuffleCount: 0,
    players: [
      createEmptyPlayer(0, opts.hostName || 'Jugador 1', false),
      createEmptyPlayer(
        1,
        opts.guestName || (opts.mode === 'tester' ? 'Bot Tester' : isBot ? 'Guardián IA' : 'Jugador 2'),
        isBot
      ),
    ],
    combatLog: ['Sala creada. Esperando inicio del duelo Hypercore.'],
    lastResolution: null,
    winnerPlayerIndex: null,
    stateVersion: 1,
  };
}

function buildElementDeck(expansions: ExpansionId[], settings?: MatchSettings): ElementCard[] {
  const deck: ElementCard[] = [];
  let uidCounter = 1;
  // 25 copies of each of the 5 Cores = 125 Core cards
  for (const cType of ALL_CORE_TYPES) {
    for (let i = 0; i < 25; i++) {
      deck.push({
        uid: `core_${cType}_${uidCounter++}`,
        kind: 'core',
        coreType: cType,
        image: CORE_IMAGES[cType],
      });
    }
  }

  let abilities = ABILITIES_CATALOG.filter((a) => expansions.includes(a.expansionId));
  if (settings?.isCustom) {
    if (settings.abilityMode === 'none') {
      abilities = [];
    } else if (settings.abilityMode === 'count') {
      const pool =
        settings.customChampionIds.length >= 20 ? ABILITIES_CATALOG : abilities;
      const cap = Math.max(0, Math.min(pool.length, Math.floor(settings.abilityCount)));
      abilities = shuffleArray(pool).slice(0, cap);
    } else if (settings.abilityMode === 'custom') {
      const set = new Set(settings.customAbilityIds);
      abilities = ABILITIES_CATALOG.filter((a) => set.has(a.id));
    }
  }

  // 1 copy of each selected Habilidad (no duplicates)
  for (const ab of abilities) {
    deck.push({
      uid: `hab_${ab.id}_${uidCounter++}`,
      kind: 'habilidad',
      abilityId: ab.id,
    });
  }
  return shuffleArray(deck);
}

function drawCardsFromElementDeck(state: MatchState, count: number): ElementCard[] {
  const drawn: ElementCard[] = [];
  for (let i = 0; i < count; i++) {
    if (state.elementDeck.length === 0) {
      if (state.discardPile.length === 0) break;
      state.elementDeck = shuffleArray(state.discardPile);
      state.discardPile = [];
      state.reshuffleCount += 1;
      state.combatLog.push('🔄 ¡El Mazo de Elementos se agotó! Se rebaraja el descarte (se interrumpen contadores incompletos).');
      // Interrupt incomplete reshuffle-sensitive counters per rules
      for (const p of state.players) {
        if (p.counters.hypernovaActive && p.counters.hypernovaCount < 5) {
          p.counters.hypernovaActive = false;
          p.counters.hypernovaCount = 0;
        }
        if (p.counters.arborificacionActive && p.counters.arborificacionCount < 5) {
          p.counters.arborificacionActive = false;
          p.counters.arborificacionCount = 0;
        }
        if (p.counters.velocidadDiosActive && p.counters.velocidadDiosCount < 5) {
          p.counters.velocidadDiosActive = false;
          p.counters.velocidadDiosCount = 0;
        }
        if (p.counters.chiveoActive && p.counters.chiveoCount < 4) {
          p.counters.chiveoActive = false;
          p.counters.chiveoCount = 0;
        }
      }
    }
    const next = state.elementDeck.pop();
    if (next) drawn.push(next);
  }
  return drawn;
}

/**
 * Counts how many times `requiredCores` can be satisfied by `availableCores`.
 * Every played core on a player's table is reusable across Base, all Champion skills, and all Ability cards!
 */
export function countComboActivations(
  availableCores: CoreType[],
  requiredCores: CoreType[],
  disabledCore: CoreType | null = null
): number {
  if (requiredCores.length === 0) return 1;
  const filtered = disabledCore ? availableCores.filter((c) => c !== disabledCore) : [...availableCores];
  const counts: Record<CoreType, number> = {
    ataque: 0,
    defensa: 0,
    inteligencia: 0,
    velocidad: 0,
    multicore: 0,
  };
  for (const c of filtered) {
    counts[c] = (counts[c] || 0) + 1;
  }

  let activations = 0;
  while (activations < 30) {
    const temp = { ...counts };
    let ok = true;
    for (const req of requiredCores) {
      if (temp[req] > 0) {
        temp[req] -= 1;
      } else {
        ok = false;
        break;
      }
    }
    if (!ok) break;
    Object.assign(counts, temp);
    activations += 1;
  }
  return activations;
}

export function canPlayAbilityCard(state: MatchState, playerIndex: 0 | 1, abilityId: string): { ok: boolean; reason?: string } {
  const def = ABILITIES_BY_ID[abilityId];
  if (!def) return { ok: false, reason: 'Carta desconocida' };
  const player = state.players[playerIndex];
  const opponent = state.players[playerIndex === 0 ? 1 : 0];
  const txt = def.text.toLowerCase();

  if (state.players[0].combatMods.antiMagicActive || state.players[1].combatMods.antiMagicActive || opponent.combatMods.furiaOnEnemy) {
    return { ok: false, reason: 'Las habilidades están suspendidas en este combate' };
  }

  // Phase-restricted cards
  const isAttacker = state.attackerIndex === playerIndex;
  if (txt.includes('solo se activa en fase de defensor') && isAttacker) {
    return { ok: false, reason: 'Solo se puede activar siendo Defensor' };
  }
  if ((txt.includes('solo se activa en fase de atacante') || txt.includes('en la fase de atacante')) && !isAttacker) {
    return { ok: false, reason: 'Solo se puede activar siendo Atacante' };
  }
  if (txt.includes('1 campeón restante') && player.team.filter((t) => t.alive).length > 1) {
    return { ok: false, reason: 'Requiere que solo te quede 1 campeón vivo' };
  }

  if (def.cores.length === 0) return { ok: true };

  // Remember user rule: "cuando habla de combinacion en mesa se juntan los mios y los rivales"
  const usesSharedTable =
    txt.includes('combinación aparece en mesa') ||
    txt.includes('combinacion aparece en mesa') ||
    def.cores.length >= 4;
  const myEffectiveCores: CoreType[] = player.tableCores.map((c) => c.actingAs);
  const effectivePool: CoreType[] = usesSharedTable
    ? [...myEffectiveCores, ...opponent.tableCores.map((c) => c.actingAs)]
    : myEffectiveCores;

  const hits = countComboActivations(effectivePool, def.cores, opponent.combatMods.disabledEnemyCore);
  if (hits > 0) {
    return { ok: true };
  }
  return {
    ok: false,
    reason: `Necesitas en mesa: ${def.cores.map((c) => c.toUpperCase()).join(' + ')}`,
  };
}

function countTableCoreType(cores: PlayedCore[], target: CoreType): number {
  return cores.filter((c) => c.actingAs === target).length;
}

function countDiscardCoreType(discard: ElementCard[], target: CoreType): number {
  return discard.filter((c) => c.kind === 'core' && c.coreType === target).length;
}

interface ParsedEffect {
  addAttack: number;
  addDefense: number;
  addBuff: number;
  enemyDebuff: number;
  baseAttackDelta: number;
  baseDefenseDelta: number;
  stealBaseAttack: number;
  stealBaseDefense: number;
  multBaseAttack: number;
  multTotalDefense: number;
  breakEnemyShield: boolean;
  reflectPhysical: boolean;
  mirrorTotalAttack: boolean;
  rompeEspadas: boolean;
  summaryParts: string[];
}

function parsePassiveSkillText(
  rawText: string,
  activations: number,
  ctx: {
    myCores: PlayedCore[];
    enemyCores: PlayedCore[];
    allTableCores: PlayedCore[];
    totalTableCardsCount: number;
    discardPile: ElementCard[];
    myAliveAllies: number;
    myDeadAllies: number;
    enemyAliveAllies: number;
    myHandCount: number;
    enemyHandCount: number;
    myActiveSkillsCount: number;
    enemyActiveSkillsCount: number;
    abilitiesDiscarded: number;
    combosInterrupted: number;
    isDefender: boolean;
    allyTwoBasesSum: { atk: number; def: number };
  }
): ParsedEffect {
  const res: ParsedEffect = {
    addAttack: 0,
    addDefense: 0,
    addBuff: 0,
    enemyDebuff: 0,
    baseAttackDelta: 0,
    baseDefenseDelta: 0,
    stealBaseAttack: 0,
    stealBaseDefense: 0,
    multBaseAttack: 1,
    multTotalDefense: 1,
    breakEnemyShield: false,
    reflectPhysical: false,
    mirrorTotalAttack: false,
    rompeEspadas: false,
    summaryParts: [],
  };

  if (activations <= 0) return res;
  const text = rawText.replace(/\s+/g, ' ').trim();
  const lower = text.toLowerCase();

  // Conditional checks
  if (lower.includes('fase de defensor') && !ctx.isDefender) {
    return res;
  }
  if (lower.includes('enemigo posee más campeones') && !(ctx.enemyAliveAllies > ctx.myAliveAllies)) {
    return res;
  }
  if (lower.includes('enemigo posee más cartas en mano') && !(ctx.enemyHandCount > ctx.myHandCount)) {
    return res;
  }

  // Oposición de Fuerzas (Udayan)
  if (lower.includes('oposición de fuerzas')) {
    const myCount = ctx.myCores.length;
    const enCount = ctx.enemyCores.length;
    if (enCount > myCount) {
      res.addAttack += 2500 * activations;
      res.summaryParts.push(`+${2500 * activations} Daño`);
    } else if (myCount > enCount) {
      res.addDefense += 2500 * activations;
      res.summaryParts.push(`+${2500 * activations} Defensa`);
    } else {
      res.addBuff += 3500 * activations;
      res.summaryParts.push(`+${3500 * activations} Buff`);
    }
    return res;
  }

  // Mylenos conditional combos on table
  if (lower.includes('según las combinaciones en mesa')) {
    const pool = ctx.allTableCores.map((c) => c.actingAs);
    if (countComboActivations(pool, ['inteligencia', 'velocidad', 'ataque']) > 0) {
      res.addAttack += 3000;
      res.summaryParts.push('+3000 Daño');
    }
    if (countComboActivations(pool, ['defensa', 'multicore']) > 0) {
      res.addDefense += 3000;
      res.summaryParts.push('+3000 Defensa');
    }
    if (countComboActivations(pool, ['ataque', 'ataque', 'multicore']) > 0) {
      res.addBuff += 2000;
      res.summaryParts.push('+2000 Buff');
    }
    return res;
  }

  // Fuerza aliada (adds base of 2 allied champions)
  if (lower.includes('fuerza aliada') || lower.includes('base de dos campeones aliados') || lower.includes('base de 2 campeones aliados')) {
    res.baseAttackDelta += ctx.allyTwoBasesSum.atk;
    res.baseDefenseDelta += ctx.allyTwoBasesSum.def;
    res.summaryParts.push(`+${ctx.allyTwoBasesSum.atk}/+${ctx.allyTwoBasesSum.def} Base Aliada`);
  }

  // Multipliers
  if (lower.includes('daño base x3')) {
    res.multBaseAttack = 3;
    res.summaryParts.push('Daño Base ×3');
  }
  if (lower.includes('defensa total x3')) {
    res.multTotalDefense = 3;
    res.summaryParts.push('Defensa Total ×3');
  } else if (lower.includes('defensa total activa del jugador x2')) {
    res.multTotalDefense = 2;
    res.summaryParts.push('Defensa Total ×2');
  }

  // Shield break / Reflection / Rompe espadas
  if (lower.includes('rompe escudo') || lower.includes('ignora la defensa total rival') || lower.includes('anula la defensa rival')) {
    res.breakEnemyShield = true;
    res.summaryParts.push('Rompe Escudo Rival');
  }
  if (lower.includes('refleja el daño causado por [ataque] rival') || lower.includes('devuelve la totalidad del daño recibido por los [ataque]')) {
    res.reflectPhysical = true;
    res.summaryParts.push('Refleja Daño Físico');
  }
  if (lower.includes('refleja el total del daño activo recibido')) {
    res.mirrorTotalAttack = true;
    res.summaryParts.push('Espejo Daño Total');
  }
  if (lower.includes('rompe espadas') || lower.includes('no supera por 2000 a tu defensa') || lower.includes('por encima de 2000 a tu defensa')) {
    res.rompeEspadas = true;
    res.summaryParts.push('Rompe Espadas');
  }

  // Scaling patterns: "+X de <Stat> por (cada) [<core>] en mesa"
  const perCoreTableRegex = /([+-]?\s*\d+)\s*(?:de\s+)?(daño|defensa|buff|debuff|veneno|sangrado|critico|crítico)\s+(?:al\s+rival\s+|a\s+todos\s+los\s+rivales\s+)?por\s+(?:cada\s+)?\[(ataque|defensa|inteligencia|velocidad|multicore)\]\s+en\s+(?:tu\s+)?mesa/gi;
  let usedPerCore = false;
  let match: RegExpExecArray | null;
  while ((match = perCoreTableRegex.exec(text)) !== null) {
    usedPerCore = true;
    const rawVal = parseInt(match[1].replace(/\s+/g, ''), 10);
    const stat = match[2].toLowerCase();
    const coreKey = match[3].toLowerCase() as CoreType;
    const pool = lower.includes('en tu mesa') ? ctx.myCores : ctx.allTableCores;
    const cnt = countTableCoreType(pool, coreKey);
    const total = Math.abs(rawVal) * cnt * activations;
    if (stat === 'debuff' || stat === 'veneno' || stat === 'sangrado' || rawVal < 0) {
      res.enemyDebuff += total;
      res.summaryParts.push(`-${total} al Rival (${cnt} ${coreKey})`);
    } else if (stat === 'daño' || stat === 'critico' || stat === 'crítico') {
      res.addAttack += total;
      res.summaryParts.push(`+${total} Daño (${cnt} ${coreKey})`);
    } else if (stat === 'defensa') {
      res.addDefense += total;
      res.summaryParts.push(`+${total} Defensa (${cnt} ${coreKey})`);
    } else {
      res.addBuff += total;
      res.summaryParts.push(`+${total} Buff (${cnt} ${coreKey})`);
    }
  }

  // Scaling: per card on table (Elementalismo simple)
  if (lower.includes('por cada carta en mesa')) {
    const m = text.match(/\+(\d+)\s*de\s*buff/i);
    const val = (m ? parseInt(m[1], 10) : 300) * ctx.totalTableCardsCount * activations;
    res.addBuff += val;
    res.summaryParts.push(`+${val} Buff (${ctx.totalTableCardsCount} cartas)`);
    return res;
  }

  // Scaling: per card or core in discard pile
  const perCoreDiscard = text.match(/\+\s*(\d+)\s*de\s*(daño|defensa|buff)\s*por\s*(?:cada\s*)?\[(ataque|defensa|inteligencia|velocidad|multicore)\]\s*en\s*(?:la\s*)?pila\s*de\s*descarte/i);
  if (perCoreDiscard) {
    const unit = parseInt(perCoreDiscard[1], 10);
    const stat = perCoreDiscard[2].toLowerCase();
    const cType = perCoreDiscard[3].toLowerCase() as CoreType;
    const cnt = countDiscardCoreType(ctx.discardPile, cType);
    const extra = cnt >= 10 && lower.includes('1000') ? 1000 : 0;
    const total = (unit * cnt + extra) * activations;
    if (stat === 'daño') res.addAttack += total;
    else if (stat === 'defensa') res.addDefense += total;
    else res.addBuff += total;
    res.summaryParts.push(`+${total} ${stat} (${cnt} en descarte)`);
    return res;
  }

  if (lower.includes('por cada carta en la pila de descarte') || lower.includes('por cada carta en tu pila de descartes')) {
    const val = 100 * ctx.discardPile.length * activations;
    res.addBuff += val;
    res.summaryParts.push(`+${val} Buff (${ctx.discardPile.length} descartes)`);
    return res;
  }

  // Scaling: per alive or fallen ally
  if (lower.includes('por aliado vivo') || lower.includes('por cada aliado vivo')) {
    const m = text.match(/\+(\d+)/);
    const val = (m ? parseInt(m[1], 10) : 1000) * ctx.myAliveAllies * activations;
    res.addBuff += val;
    res.summaryParts.push(`+${val} Buff (${ctx.myAliveAllies} vivos)`);
    return res;
  }
  if (lower.includes('por aliado caído') || lower.includes('por cada aliado caído')) {
    const m = text.match(/\+(\d+)/);
    const val = (m ? parseInt(m[1], 10) : 1500) * ctx.myDeadAllies * activations;
    res.addBuff += val;
    res.summaryParts.push(`+${val} Buff (${ctx.myDeadAllies} caídos)`);
    return res;
  }

  // Scaling: per discarded ability
  if (lower.includes('por habilidad desechada') || lower.includes('por habilidad descartada') || lower.includes('por cada carta de habilidad desechada')) {
    const m = text.match(/\+(\d+)\s*(?:de\s*)?(daño|buff)/i);
    const unit = m ? parseInt(m[1], 10) : 2000;
    const stat = m ? m[2].toLowerCase() : 'buff';
    const val = unit * ctx.abilitiesDiscarded * activations;
    if (stat === 'daño') res.addAttack += val;
    else res.addBuff += val;
    res.summaryParts.push(`+${val} ${stat} (${ctx.abilitiesDiscarded} hab. desechadas)`);
    return res;
  }

  // Scaling: per interrupted combo (Cortar combo)
  if (lower.includes('cortar combo')) {
    const m = text.match(/\+(\d+)/);
    const val = (m ? parseInt(m[1], 10) : 5000) * ctx.combosInterrupted * activations;
    res.addAttack += val;
    if (val > 0) res.summaryParts.push(`+${val} Daño (Combo cortado)`);
    return res;
  }

  // Scaling: per active skill
  if (lower.includes('por cada habilidad activa del rival')) {
    const val = 1800 * ctx.enemyActiveSkillsCount * activations;
    res.addAttack += val;
    res.summaryParts.push(`+${val} Daño`);
    return res;
  }
  if (lower.includes('por cada habilidad activa en esta pelea')) {
    const val = 1500 * (ctx.myActiveSkillsCount + ctx.enemyActiveSkillsCount) * activations;
    res.addAttack += val;
    res.summaryParts.push(`+${val} Daño`);
    return res;
  }

  // Scaling: per card in both hands (Beleal)
  if (lower.includes('carta en la mano de ambos jugadores')) {
    const val = 1000 * (ctx.myHandCount + ctx.enemyHandCount) * activations;
    res.addAttack += val;
    res.summaryParts.push(`+${val} Daño`);
    return res;
  }

  if (usedPerCore) return res;

  // Base steals: "Roba (+)X de Daño/Defensa Base"
  const stealBaseMatches = [...text.matchAll(/roba\s+\+?(\d+)\s+de\s+(daño|defensa)\s*base/gi)];
  for (const sm of stealBaseMatches) {
    const amt = parseInt(sm[1], 10) * activations;
    if (sm[2].toLowerCase() === 'daño') {
      res.stealBaseAttack += amt;
      res.summaryParts.push(`Roba ${amt} Daño Base`);
    } else {
      res.stealBaseDefense += amt;
      res.summaryParts.push(`Roba ${amt} Defensa Base`);
    }
  }

  // Flat Base additions: "+X (de) Daño/Defensa Base" (excluding already matched steals)
  const cleanForBase = text.replace(/roba\s+\+?\d+\s+de\s+(?:daño|defensa)\s*base/gi, '');
  const addBaseMatches = [...cleanForBase.matchAll(/\+(\d+)\s*(?:de\s+)?(daño|defensa)\s+base/gi)];
  for (const bm of addBaseMatches) {
    // Skip Furia (+500 Daño Base al rival)
    if (lower.includes('al rival')) continue;
    const amt = parseInt(bm[1], 10) * activations;
    if (bm[2].toLowerCase() === 'daño') {
      res.baseAttackDelta += amt;
      res.summaryParts.push(`+${amt} Daño Base`);
    } else {
      res.baseDefenseDelta += amt;
      res.summaryParts.push(`+${amt} Defensa Base`);
    }
  }

  if (lower.includes('aumento en ambas bases') || lower.includes('valor base en [ataque] y [defensa]')) {
    const m = text.match(/\+(\d+)/);
    const amt = (m ? parseInt(m[1], 10) : 1500) * activations;
    res.baseAttackDelta += amt;
    res.baseDefenseDelta += amt;
    res.summaryParts.push(`+${amt} Ambas Bases`);
  }

  // Strip base phrases before parsing flat active Daño / Defensa / Buff / Debuff
  // Also skip counter-definition texts ("acumule 5", "cuando ambos jugadores acumulen", "si hay 10 o más", "si acierta")
  if (
    lower.includes('cuando el jugador acumule 5') ||
    lower.includes('cuando el rival acumule 5') ||
    lower.includes('acumula 5 [') ||
    lower.includes('cuando ambos jugadores acumulen 4') ||
    lower.includes('2 intentos para adivinar')
  ) {
    return res;
  }

  // Parse Invocación printed stats e.g. "Invocación (800 Daño / 700 Defensa)"
  const invocMatch = text.match(/invocación\s*\(\s*(\d+)\s*daño\s*\/\s*(\d+)\s*defensa\s*\)/i);
  if (invocMatch) {
    const iAtk = parseInt(invocMatch[1], 10) * activations;
    const iDef = parseInt(invocMatch[2], 10) * activations;
    res.addAttack += iAtk;
    res.addDefense += iDef;
    res.summaryParts.push(`Invocación +${iAtk}🔥 / +${iDef}🍃`);
  }

  const stripped = cleanForBase
    .replace(/\+\d+\s*(?:de\s+)?(?:daño|defensa)\s+base/gi, '')
    .replace(/invocación\s*\([^)]*\)/gi, '');

  // Flat +X Daño / Defensa / Buff
  const flatPlus = [...stripped.matchAll(/\+(\d+)\s*(?:de\s+)?(daño|defensa|buff)(?!\s*base)/gi)];
  for (const fm of flatPlus) {
    const amt = parseInt(fm[1], 10) * activations;
    const kind = fm[2].toLowerCase();
    if (kind === 'daño') {
      res.addAttack += amt;
      res.summaryParts.push(`+${amt} Daño`);
    } else if (kind === 'defensa') {
      res.addDefense += amt;
      res.summaryParts.push(`+${amt} Defensa`);
    } else if (kind === 'buff') {
      res.addBuff += amt;
      res.summaryParts.push(`+${amt} Buff`);
    }
  }

  // Negative Buff (e.g. Horaji -600 de Buff)
  const negBuffMatches = [...stripped.matchAll(/-\s*(\d+)\s*(?:de\s+)?buff/gi)];
  for (const nb of negBuffMatches) {
    const amt = parseInt(nb[1], 10) * activations;
    res.addBuff -= amt;
    res.summaryParts.push(`-${amt} Buff`);
  }

  // Drain / Absorb / Debuff enemy
  const debuffMatches = [...stripped.matchAll(/-\s*(\d+)\s*(?:de\s+)?(debuff|daño|defensa)/gi)];
  for (const dm of debuffMatches) {
    const amt = parseInt(dm[1], 10) * activations;
    res.enemyDebuff += amt;
    res.summaryParts.push(`-${amt} Rival`);
  }

  if (lower.includes('drena +2000 de defensa') || lower.includes('roba 2000 de daño activo')) {
    res.addBuff += 2000 * activations;
    res.enemyDebuff += 2000 * activations;
    res.summaryParts.push(`Drena ${2000 * activations}`);
  }
  if (lower.includes('absorbe 3000 de daño')) {
    res.enemyDebuff += 3000 * activations;
    res.summaryParts.push(`Absorbe ${3000 * activations}`);
  }
  if (lower.includes('causa 4000 de ceguera')) {
    res.enemyDebuff += 4000 * activations;
    res.summaryParts.push(`Ceguera -${4000 * activations}`);
  }
  if (lower.includes('causa 1800 de daño')) {
    res.addAttack += 1800 * activations;
    res.summaryParts.push(`+${1800 * activations} Daño`);
  }

  return res;
}

export function evaluateCombatBreakdowns(state: MatchState): [CombatBreakdown, CombatBreakdown] {
  const p0 = state.players[0];
  const p1 = state.players[1];
  const dualMode = Boolean(state.settings?.dualAttackDefense);

  const slot0 = p0.team.find((s) => s.slotId === p0.activeSlotId) || p0.team.find((s) => s.alive);
  const slot1 = p1.team.find((s) => s.slotId === p1.activeSlotId) || p1.team.find((s) => s.alive);

  const champ0 = slot0 ? CHAMPIONS_BY_ID[slot0.championId] : null;
  const champ1 = slot1 ? CHAMPIONS_BY_ID[slot1.championId] : null;

  const antiMagic = p0.combatMods.antiMagicActive || p1.combatMods.antiMagicActive;
  const allTableCores = [...p0.tableCores, ...p1.tableCores];
  const sharedCorePool: CoreType[] = allTableCores.map((c) => c.actingAs);
  const totalTableCardsCount =
    2 + p0.tableCores.length + p1.tableCores.length + p0.tableAbilities.length + p1.tableAbilities.length;

  const getTwoAlliesBase = (p: PlayerMatchState, activeSlotId?: string | null) => {
    const others = p.team.filter((s) => s.alive && s.slotId !== activeSlotId).slice(0, 2);
    let atk = 0;
    let def = 0;
    for (const o of others) {
      const cd = CHAMPIONS_BY_ID[o.championId];
      if (cd) {
        atk += cd.baseAttack;
        def += cd.baseDefense;
      }
    }
    return { atk, def };
  };

  interface EvalSideResult {
    activated: {
      source: string;
      text: string;
      parsed: ParsedEffect;
      activations: number;
      tier?: 1 | 2 | 3;
      abilityUid?: string;
    }[];
    tierCounts: Record<1 | 2 | 3, number>;
    abilityCounts: Record<string, number>;
  }

  // Step 1: Gather triggered skills & abilities for each side (every core on table is reusable across ALL skills & abilities!)
  const evalSideRaw = (me: PlayerMatchState, opp: PlayerMatchState, mySlot?: TeamChampionSlot, myChamp = champ0): EvalSideResult => {
    const activated: EvalSideResult['activated'] = [];
    const tierCounts: Record<1 | 2 | 3, number> = { 1: 0, 2: 0, 3: 0 };
    const abilityCounts: Record<string, number> = {};

    if (antiMagic || opp.combatMods.furiaOnEnemy || !myChamp) {
      return { activated, tierCounts, abilityCounts };
    }
    const myPool: CoreType[] = me.tableCores.map((c) => c.actingAs);
    const ctx = {
      myCores: me.tableCores,
      enemyCores: opp.tableCores,
      allTableCores,
      totalTableCardsCount,
      discardPile: state.discardPile,
      myAliveAllies: me.team.filter((t) => t.alive).length,
      myDeadAllies: me.team.filter((t) => !t.alive).length,
      enemyAliveAllies: opp.team.filter((t) => t.alive).length,
      myHandCount: me.hand.length,
      enemyHandCount: opp.hand.length,
      myActiveSkillsCount: me.tableAbilities.length + 1,
      enemyActiveSkillsCount: opp.tableAbilities.length + 1,
      abilitiesDiscarded: me.combatMods.abilitiesDiscarded,
      combosInterrupted: me.combatMods.combosInterrupted,
      isDefender: state.attackerIndex !== me.index,
      allyTwoBasesSum: getTwoAlliesBase(me, mySlot?.slotId),
    };

    // Champion's 3 skills (every core on table applies simultaneously to every skill!)
    for (const sk of myChamp.skills) {
      if (opp.combatMods.disabledEnemySkillTier === sk.tier) continue;
      const count = countComboActivations(myPool, sk.cores, opp.combatMods.disabledEnemyCore);
      tierCounts[sk.tier] = count;
      if (count > 0) {
        const parsed = parsePassiveSkillText(sk.text, count, ctx);
        activated.push({
          source: `${myChamp.name} (Nv.${sk.tier}${count > 1 ? ` ×${count}` : ''})`,
          text: sk.text,
          parsed,
          activations: count,
          tier: sk.tier,
        });
      }
    }

    // Played Ability cards on table (also scale dynamically when you play 2nd/3rd matching cores!)
    for (const pa of me.tableAbilities) {
      const def = ABILITIES_BY_ID[pa.abilityId];
      if (!def) continue;
      const txt = def.text.toLowerCase();
      const usesSharedTable =
        txt.includes('combinación aparece en mesa') ||
        txt.includes('combinacion aparece en mesa') ||
        def.cores.length >= 4;
      const count =
        def.cores.length === 0
          ? 1
          : countComboActivations(
              usesSharedTable ? sharedCorePool : myPool,
              def.cores,
              opp.combatMods.disabledEnemyCore
            );
      abilityCounts[pa.uid] = count;
      if (count > 0) {
        const parsed = parsePassiveSkillText(def.text, count, ctx);
        activated.push({
          source: `${def.name}${count > 1 ? ` ×${count}` : ''}`,
          text: def.text,
          parsed,
          activations: count,
          abilityUid: pa.uid,
        });
      }
    }

    return { activated, tierCounts, abilityCounts };
  };

  const res0 = evalSideRaw(p0, p1, slot0, champ0);
  const res1 = evalSideRaw(p1, p0, slot1, champ1);
  const raw0 = res0.activated;
  const raw1 = res1.activated;

  const sumField = (arr: typeof raw0, key: keyof ParsedEffect): number =>
    arr.reduce((acc, item) => acc + (Number(item.parsed[key]) || 0), 0);

  const stealAtk0 = sumField(raw0, 'stealBaseAttack');
  const stealDef0 = sumField(raw0, 'stealBaseDefense');
  const stealAtk1 = sumField(raw1, 'stealBaseAttack');
  const stealDef1 = sumField(raw1, 'stealBaseDefense');

  const buildBreakdown = (
    me: PlayerMatchState,
    opp: PlayerMatchState,
    mySlot: TeamChampionSlot | undefined,
    myChamp: typeof champ0,
    myRes: EvalSideResult,
    oppRaw: typeof raw0,
    myStealAtk: number,
    myStealDef: number,
    oppStealAtk: number,
    oppStealDef: number
  ): CombatBreakdown => {
    const myRaw = myRes.activated;
    const rawBaseAtk = (myChamp?.baseAttack || 0) + (mySlot?.permBaseAttackDelta || 0) + me.combatMods.baseAttackDelta;
    const rawBaseDef =
      (myChamp?.baseDefense || 0) +
      (mySlot?.permBaseDefenseDelta || 0) +
      me.combatMods.baseDefenseDelta -
      (me.counters.quemaduraActive ? 1500 : 0);

    let effBaseAtk = Math.max(0, rawBaseAtk + sumField(myRaw, 'baseAttackDelta') + myStealAtk - oppStealAtk);
    const effBaseDef = Math.max(0, rawBaseDef + sumField(myRaw, 'baseDefenseDelta') + myStealDef - oppStealDef);

    for (const r of myRaw) {
      if (r.parsed.multBaseAttack > 1) effBaseAtk *= r.parsed.multBaseAttack;
    }

    const chosen = me.combatMods.chosenStat;
    const atkEnabled = dualMode || chosen === 'ataque';
    const defEnabled = dualMode || chosen === 'defensa';

    const redDisabled = opp.combatMods.disabledEnemyCore === 'ataque';
    const greenDisabled = opp.combatMods.disabledEnemyCore === 'defensa';

    const redActivations =
      atkEnabled && !redDisabled
        ? me.tableCores.filter((c) => c.actingAs === 'ataque').length
        : 0;
    const greenActivations =
      defEnabled && !greenDisabled
        ? me.tableCores.filter((c) => c.actingAs === 'defensa').length
        : 0;

    let physicalAttack = 0;
    for (let i = 0; i < redActivations; i++) {
      physicalAttack += effBaseAtk;
    }

    let physicalDefense = 0;
    for (let i = 0; i < greenActivations; i++) {
      physicalDefense += effBaseDef;
    }

    const magicalAttack =
      !atkEnabled || antiMagic
        ? 0
        : sumField(myRaw, 'addAttack') + me.combatMods.bonusAttack + (mySlot?.permAttackBonus || 0);
    const magicalDefense =
      !defEnabled || antiMagic
        ? 0
        : sumField(myRaw, 'addDefense') + me.combatMods.bonusDefense + (mySlot?.permDefenseBonus || 0);

    const enemyDebuffOnMe = antiMagic ? 0 : sumField(oppRaw, 'enemyDebuff') + opp.combatMods.blindAbsorbEnemy;
    const buffPool = antiMagic
      ? 0
      : sumField(myRaw, 'addBuff') + me.combatMods.bonusBuff + (mySlot?.nextFightBuff || 0) - enemyDebuffOnMe;

    const enemyShieldBrokenMe =
      !antiMagic && (opp.combatMods.shieldBrokenOnEnemy || oppRaw.some((r) => r.parsed.breakEnemyShield));

    let totalAttackScore = 0;
    let totalDefenseScore = 0;
    let finalScore = 0;

    if (dualMode) {
      // Custom Dual Attack & Defense mode: both stats active simultaneously and summed together!
      totalAttackScore = Math.max(0, physicalAttack + magicalAttack);
      totalDefenseScore = enemyShieldBrokenMe ? 0 : Math.max(0, physicalDefense + magicalDefense);
      if (!enemyShieldBrokenMe) {
        for (const r of myRaw) {
          if (r.parsed.multTotalDefense > 1) totalDefenseScore *= r.parsed.multTotalDefense;
        }
      }
      finalScore = Math.max(0, totalAttackScore + totalDefenseScore + buffPool);
    } else {
      totalAttackScore = chosen === 'ataque' ? Math.max(0, physicalAttack + magicalAttack + buffPool) : 0;
      totalDefenseScore =
        chosen === 'defensa' && !enemyShieldBrokenMe
          ? Math.max(0, physicalDefense + magicalDefense + buffPool)
          : 0;
      if (chosen === 'defensa' && !enemyShieldBrokenMe) {
        for (const r of myRaw) {
          if (r.parsed.multTotalDefense > 1) totalDefenseScore *= r.parsed.multTotalDefense;
        }
      }
      finalScore = chosen === 'ataque' ? totalAttackScore : chosen === 'defensa' ? totalDefenseScore : 0;
    }

    const activatedSkills: ActivatedSkillEntry[] = myRaw.map((r) => ({
      source: r.source,
      text: r.text,
      effectSummary: r.parsed.summaryParts.join(' · ') || 'Efecto activo',
      activations: r.activations,
      tier: r.tier,
      abilityUid: r.abilityUid,
    }));

    return {
      stance: dualMode ? 'ambos' : chosen,
      effectiveBaseAttack: effBaseAtk,
      effectiveBaseDefense: effBaseDef,
      redActivations,
      greenActivations,
      physicalAttack,
      physicalDefense,
      magicalAttack,
      magicalDefense,
      buffPool,
      totalAttackScore,
      totalDefenseScore,
      finalScore,
      championTierCounts: myRes.tierCounts,
      tableAbilityCounts: myRes.abilityCounts,
      activatedSkills,
    };
  };

  const b0 = buildBreakdown(p0, p1, slot0, champ0, res0, raw1, stealAtk0, stealDef0, stealAtk1, stealDef1);
  const b1 = buildBreakdown(p1, p0, slot1, champ1, res1, raw0, stealAtk1, stealDef1, stealAtk0, stealDef0);

  // Post-pass: Physical reflection, Espejo, Rompe espadas, Chiveo halve, Perfect Evasion
  const applyCrossEffects = (me: PlayerMatchState, opp: PlayerMatchState, myB: CombatBreakdown, oppB: CombatBreakdown, myRaw: typeof raw0, oppRaw: typeof raw0) => {
    if (antiMagic) return;
    const chosen = dualMode ? 'ambos' : me.combatMods.chosenStat;
    if (myRaw.some((r) => r.parsed.reflectPhysical) || me.combatMods.reflectPhysicalEnemy) {
      if (oppB.physicalAttack > 0 && chosen) {
        if (chosen === 'defensa') {
          myB.magicalDefense += oppB.physicalAttack;
          myB.totalDefenseScore += oppB.physicalAttack;
        } else {
          myB.magicalAttack += oppB.physicalAttack;
          myB.totalAttackScore += oppB.physicalAttack;
        }
      }
    }
    if (myRaw.some((r) => r.parsed.mirrorTotalAttack) && chosen && oppB.totalAttackScore > 0) {
      if (chosen === 'defensa') {
        myB.totalDefenseScore = Math.max(myB.totalDefenseScore, oppB.totalAttackScore);
      } else {
        myB.totalAttackScore = Math.max(myB.totalAttackScore, oppB.totalAttackScore);
      }
    }
    if (
      oppRaw.some((r) => r.parsed.rompeEspadas) &&
      (chosen === 'ataque' || chosen === 'ambos') &&
      (opp.combatMods.chosenStat === 'defensa' || dualMode)
    ) {
      if (myB.totalAttackScore > 0 && myB.totalAttackScore - oppB.totalDefenseScore <= 2000) {
        myB.totalAttackScore = Math.floor(myB.totalAttackScore / 2);
      }
    }
    if (opp.combatMods.halveEnemyScore) {
      myB.totalAttackScore = Math.floor(myB.totalAttackScore / 2);
      myB.totalDefenseScore = Math.floor(myB.totalDefenseScore / 2);
    }
    if (dualMode) {
      myB.finalScore = Math.max(0, myB.totalAttackScore + myB.totalDefenseScore + myB.buffPool);
      if (opp.combatMods.halveEnemyScore) {
        myB.finalScore = Math.floor(myB.finalScore / 2);
      }
    } else {
      myB.finalScore = chosen === 'ataque' ? myB.totalAttackScore : chosen === 'defensa' ? myB.totalDefenseScore : 0;
    }
    if (me.combatMods.perfectEvasion && chosen) {
      myB.finalScore = Math.max(myB.finalScore, oppB.finalScore + 1000);
    }
  };

  applyCrossEffects(p0, p1, b0, b1, raw0, raw1);
  applyCrossEffects(p1, p0, b1, b0, raw1, raw0);

  return [b0, b1];
}

function autoSyncBestBuffTarget(state: MatchState, pIdx: 0 | 1): void {
  const p = state.players[pIdx];
  if (p.combatMods.chosenStat) {
    p.combatMods.buffTarget = p.combatMods.chosenStat;
  }
}

function registerCorePlayedCounters(state: MatchState, playerIndex: 0 | 1, effectiveCore: CoreType, rawCore: CoreType): void {
  const me = state.players[playerIndex];
  const opp = state.players[playerIndex === 0 ? 1 : 0];

  // Cure Quemadura when playing 3 [velocidad]
  if (me.counters.quemaduraActive && (effectiveCore === 'velocidad' || rawCore === 'velocidad')) {
    me.counters.quemaduraCureVelocityCount += 1;
    if (me.counters.quemaduraCureVelocityCount >= 3) {
      me.counters.quemaduraActive = false;
      me.counters.quemaduraCureVelocityCount = 0;
      state.combatLog.push(`💧 ${me.name} apagó la Quemadura al jugar 3 Velocidad.`);
    }
  }

  // Hypernova (5 inteligencia by owner)
  if (me.counters.hypernovaActive && effectiveCore === 'inteligencia') {
    me.counters.hypernovaCount = Math.min(5, me.counters.hypernovaCount + 1);
  }
  // Velocidad de dios (5 velocidad by owner)
  if (me.counters.velocidadDiosActive && effectiveCore === 'velocidad') {
    me.counters.velocidadDiosCount = Math.min(5, me.counters.velocidadDiosCount + 1);
  }
  // Arborificación (5 defensa played by enemy)
  if (opp.counters.arborificacionActive && effectiveCore === 'defensa') {
    opp.counters.arborificacionCount = Math.min(5, opp.counters.arborificacionCount + 1);
  }
  // Chiveo (4 multicore by both players)
  if (rawCore === 'multicore') {
    if (me.counters.chiveoActive) me.counters.chiveoCount = Math.min(4, me.counters.chiveoCount + 1);
    if (opp.counters.chiveoActive) opp.counters.chiveoCount = Math.min(4, opp.counters.chiveoCount + 1);
  }
  // Sonata del alba
  if (me.counters.sonataActive) {
    if (!me.counters.sonataSeenCores.includes(rawCore)) {
      me.counters.sonataSeenCores.push(rawCore);
    }
    if (me.counters.sonataSeenCores.length >= 5) {
      me.counters.sonataActive = false;
      me.counters.sonataSeenCores = [];
      for (const slot of me.team) {
        if (slot.alive) slot.nextFightBuff += 2000;
      }
      state.combatLog.push(`🌅 ¡Sonata del Alba completada! Todos los aliados de ${me.name} reciben +2000 Buff.`);
    }
  }
}

function executeImmediateAbilitySideEffects(state: MatchState, playerIndex: 0 | 1, abilityId: string, targetMeta?: string): void {
  const def = ABILITIES_BY_ID[abilityId];
  if (!def) return;
  const me = state.players[playerIndex];
  const opp = state.players[playerIndex === 0 ? 1 : 0];
  const name = def.name.toUpperCase();
  const lower = def.text.toLowerCase();

  if (name.includes('JARRÓN DE LA FORTUNA')) {
    const extra = drawCardsFromElementDeck(state, 3);
    me.hand.push(...extra);
    state.combatLog.push(`🏺 ${me.name} robó 3 cartas extra con Jarrón de la Fortuna.`);
  } else if (name.includes('TORBELLINO')) {
    me.hand.push(...drawCardsFromElementDeck(state, 1));
    opp.hand.push(...drawCardsFromElementDeck(state, 1));
    state.elementDeck = shuffleArray(state.elementDeck);
    state.combatLog.push('🌪️ Torbellino: Ambos jugadores roban 1 carta extra y se rebaraja el mazo.');
  } else if (name.includes('TERREMOTO')) {
    for (const p of state.players) {
      for (const tc of p.tableCores) {
        state.discardPile.push({ uid: tc.uid, kind: 'core', coreType: tc.coreType, image: tc.image });
      }
      for (const ta of p.tableAbilities) {
        state.discardPile.push({ uid: ta.uid, kind: 'habilidad', abilityId: ta.abilityId });
      }
      state.discardPile.push(...p.hand);
      p.tableCores = [];
      p.tableAbilities = [];
      p.hand = [];
    }
    state.elementDeck = shuffleArray([...state.elementDeck, ...state.discardPile]);
    state.discardPile = [];
    p0Draw5AndP1Draw5(state);
    state.combatLog.push('🌋 ¡Terremoto! Mesa limpia, mazo rebarajado y nueva mano de 5 cartas para ambos.');
  } else if (name.includes('DUELO DE ESPADAS')) {
    p0Draw5AndP1Draw5(state);
    state.combatLog.push('⚔️ Duelo de Espadas: Ambos jugadores reciben 5 cartas extra en este combate.');
  } else if (name.includes('CAMBIO ELEMENTAL')) {
    const tmp = me.hand;
    me.hand = opp.hand;
    opp.hand = tmp;
    state.combatLog.push(`🔄 ¡Cambio Elemental! ${me.name} intercambió su mano con ${opp.name}.`);
  } else if (name.includes('SAQUEO')) {
    if (opp.hand.length > 0) {
      const shuffledOpp = shuffleArray(opp.hand);
      const stolen = shuffledOpp.slice(0, 2);
      const stolenIds = new Set(stolen.map((s) => s.uid));
      opp.hand = opp.hand.filter((c) => !stolenIds.has(c.uid));
      me.hand.push(...stolen);
      state.combatLog.push(`🏴‍☠️ Saqueo: ${me.name} robó ${stolen.length} carta(s) de la mano de ${opp.name}.`);
    } else {
      me.hand.push(...drawCardsFromElementDeck(state, 3));
      state.combatLog.push(`🏴‍☠️ Saqueo: Mano rival vacía, ${me.name} robó 3 cartas del mazo.`);
    }
  } else if (name.includes('CONGELACIÓN')) {
    opp.frozenMulligan = true;
    state.combatLog.push(`❄️ Congelación: ${opp.name} no podrá rebobinar su mano en el próximo combate.`);
  } else if (name.includes('ERUPCIÓN')) {
    opp.counters.quemaduraActive = true;
    opp.counters.quemaduraCureVelocityCount = 0;
    state.combatLog.push(`🌋 Erupción: ${opp.name} sufre Quemadura (-1500 Defensa hasta jugar 3 Velocidad).`);
  } else if (name.includes('SEÑUELO')) {
    me.counters.senueloCount += 1;
    state.combatLog.push(`🛡️ ${me.name} invocó un Señuelo protector para su equipo.`);
  } else if (name.includes('SONATA DEL ALBA')) {
    me.counters.sonataActive = true;
    state.combatLog.push(`🎵 Sonata del Alba iniciada para ${me.name}.`);
  } else if (name.includes('HYPERNOVA')) {
    me.counters.hypernovaActive = true;
    state.combatLog.push(`☄️ Contador Hypernova iniciado para ${me.name} (${me.counters.hypernovaCount}/5 Inteligencia).`);
  } else if (name.includes('ARBORIFICACIÓN')) {
    me.counters.arborificacionActive = true;
    state.combatLog.push(`🌳 Contador Arborificación iniciado (${me.counters.arborificacionCount}/5 Defensa rival).`);
  } else if (name.includes('VELOCIDAD DE DIOS')) {
    me.counters.velocidadDiosActive = true;
    state.combatLog.push(`⚡ Contador Velocidad de Dios iniciado (${me.counters.velocidadDiosCount}/5 Velocidad).`);
  } else if (name.includes('MAGIA CHIVETICA')) {
    me.counters.chiveoActive = true;
    state.combatLog.push(`🐔 Contador Magia Chivética iniciado (${me.counters.chiveoCount}/4 Multicore).`);
  } else if (name.includes('NÚCLEO ANTIMAGIA')) {
    me.combatMods.antiMagicActive = true;
    state.combatLog.push('🚫 ¡Núcleo Antimagia! Todas las habilidades quedan suspendidas en este combate.');
  } else if (name.includes('RUGIDO DE BESTIA')) {
    me.combatMods.furiaOnEnemy = true;
    opp.combatMods.baseAttackDelta += 500;
    state.combatLog.push(`🦁 Rugido de Bestia: ${opp.name} gana +500 Daño Base pero pierde sus habilidades este combate.`);
  } else if (name.includes('BENDICIÓN')) {
    for (const s of me.team) {
      s.permAttackBonus += 1000;
      s.permDefenseBonus += 1000;
    }
    state.combatLog.push(`✨ Bendición: Todos los campeones de ${me.name} ganan +1000 permanente.`);
  } else if (name.includes('POCIÓN MALDITA')) {
    for (const s of opp.team) {
      if (!s.statuses.includes('inmunidad')) {
        s.permAttackBonus -= 1000;
      }
    }
    state.combatLog.push(`☠️ Poción Maldita: Los campeones de ${opp.name} sufren -1000 Daño.`);
  } else if (name.includes('INMUNIDAD')) {
    const slot = me.team.find((s) => s.slotId === me.activeSlotId) || me.team.find((s) => s.alive);
    if (slot) {
      slot.statuses = ['inmunidad'];
      me.counters.quemaduraActive = false;
      me.frozenMulligan = false;
      state.combatLog.push(`🛡️ Inmunidad otorgada a ${CHAMPIONS_BY_ID[slot.championId]?.name}.`);
    }
  } else if (name.includes('RITUAL OSCURO')) {
    const extraId = state.championDeckIds.pop();
    if (extraId) {
      me.team.push({
        slotId: `p${playerIndex}_extra_${Date.now()}`,
        championId: extraId,
        row: 'back',
        alive: true,
        permAttackBonus: 0,
        permDefenseBonus: 0,
        permBaseAttackDelta: 0,
        permBaseDefenseDelta: 0,
        nextFightBuff: 0,
        statuses: [],
      });
      state.combatLog.push(`🌑 ¡Ritual Oscuro! ${me.name} invocó a ${CHAMPIONS_BY_ID[extraId]?.name} a su retaguardia.`);
    }
  } else if (name.includes('ALIENTO DE DRAGÓN')) {
    const idx = opp.tableCores.findIndex((c) => c.actingAs === 'inteligencia' || c.actingAs === 'velocidad');
    if (idx >= 0) {
      const [removed] = opp.tableCores.splice(idx, 1);
      state.discardPile.push({ uid: removed.uid, kind: 'core', coreType: removed.coreType, image: removed.image });
      me.combatMods.bonusBuff += 1500;
      me.combatMods.combosInterrupted += 1;
      state.combatLog.push(`🐉 Aliento de Dragón anuló un core ${removed.actingAs} rival (+1500 Buff).`);
    }
  } else if (name.includes('FRUTO DE LA DESGRACIA')) {
    const idx = opp.tableCores.findIndex((c) => c.coreType === 'multicore');
    if (idx >= 0) {
      const [removed] = opp.tableCores.splice(idx, 1);
      state.discardPile.push({ uid: removed.uid, kind: 'core', coreType: removed.coreType, image: removed.image });
      me.combatMods.bonusBuff += 1800;
      me.combatMods.combosInterrupted += 1;
      state.combatLog.push(`🍎 Fruto de la Desgracia anuló un Multicore rival (+1800 Buff).`);
    }
  } else if (name.includes('PREMONICIÓN') && targetMeta) {
    me.combatMods.disabledEnemyCore = targetMeta as CoreType;
    state.combatLog.push(`👁️ Premonición prohíbe al rival el core ${targetMeta.toUpperCase()} este combate.`);
  } else if (name.includes('PRETIDIGITACIÓN') || name.includes('PRESTIDIGITACIÓN')) {
    const peek = drawCardsFromElementDeck(state, 2);
    const guessed = (targetMeta as CoreType) || 'ataque';
    const hit = peek.some((c) => c.kind === 'core' && c.coreType === guessed);
    if (hit) {
      me.combatMods.bonusAttack += 5000;
      state.discardPile.push(...peek);
      state.combatLog.push(`🎩 ¡Prestidigitación acertada (${guessed.toUpperCase()})! +5000 de Daño.`);
    } else {
      me.hand.push(...peek);
      state.combatLog.push(`🎩 Prestidigitación: no salió ${guessed.toUpperCase()}, conservas las 2 cartas en tu mano.`);
    }
  } else if (name.includes('MAREMOTO')) {
    const [drawn] = drawCardsFromElementDeck(state, 1);
    let bonus = 1500;
    if (drawn) {
      if (drawn.kind === 'habilidad') bonus = 1000;
      else if (drawn.coreType === 'velocidad') bonus = 1500;
      else if (drawn.coreType === 'inteligencia') bonus = 1800;
      else if (drawn.coreType === 'defensa') bonus = 2200;
      else if (drawn.coreType === 'ataque') bonus = 2800;
      else if (drawn.coreType === 'multicore') bonus = 3400;
      state.discardPile.push(drawn);
    }
    me.combatMods.bonusAttack += bonus;
    state.combatLog.push(`🌊 Maremoto otorgó +${bonus} de Daño.`);
  } else if (name.includes('MAESTRÍA DE LAS ARTES')) {
    const idx = state.elementDeck.findIndex((c) => c.kind === 'habilidad');
    if (idx >= 0) {
      const [found] = state.elementDeck.splice(idx, 1);
      me.hand.push(found);
      state.elementDeck = shuffleArray(state.elementDeck);
      state.combatLog.push(`📜 Maestría de las Artes trajo una Habilidad del mazo a la mano de ${me.name}.`);
    }
  } else if (name.includes('APILADOR DE BASURA')) {
    state.discardPile.push(...me.hand);
    me.hand = [];
    state.discardPile = shuffleArray(state.discardPile);
    const recovered = state.discardPile.splice(0, 6);
    me.hand.push(...recovered);
    state.combatLog.push(`♻️ Apilador de Basura: ${me.name} renovó su mano con 6 cartas del descarte.`);
  } else if (name.includes('GRITO DE GUERRA')) {
    const slot = me.team.find((s) => s.slotId === me.activeSlotId);
    if (slot && !slot.statuses.includes('grito_guerra')) {
      slot.statuses.push('grito_guerra');
      state.combatLog.push(`🔥 Grito de Guerra activado en ${CHAMPIONS_BY_ID[slot.championId]?.name}.`);
    }
  } else if (lower.includes('roba 1 carta') || lower.includes('saca 1 carta')) {
    me.hand.push(...drawCardsFromElementDeck(state, 1));
  }
}

function p0Draw5AndP1Draw5(state: MatchState): void {
  state.players[0].hand.push(...drawCardsFromElementDeck(state, 5));
  state.players[1].hand.push(...drawCardsFromElementDeck(state, 5));
}

function resolveCombatClash(state: MatchState): void {
  autoSyncBestBuffTarget(state, 0);
  autoSyncBestBuffTarget(state, 1);
  const [b0, b1] = evaluateCombatBreakdowns(state);
  const p0 = state.players[0];
  const p1 = state.players[1];
  const slot0 = p0.team.find((s) => s.slotId === p0.activeSlotId)!;
  const slot1 = p1.team.find((s) => s.slotId === p1.activeSlotId)!;
  const champ0 = CHAMPIONS_BY_ID[slot0.championId];
  const champ1 = CHAMPIONS_BY_ID[slot1.championId];

  const cardsToDraw = Math.max(5, Math.min(10, state.settings?.cardsPerCombat || 5));

  // Tiebreaker rule: draw cardsPerCombat more cards and continue until someone is higher
  if (b0.finalScore === b1.finalScore) {
    if (state.elementDeck.length === 0 && state.discardPile.length === 0) {
      b0.finalScore += state.attackerIndex === 0 ? 100 : 0;
      b1.finalScore += state.attackerIndex === 1 ? 100 : 0;
    } else {
      p0.hand.push(...drawCardsFromElementDeck(state, cardsToDraw));
      p1.hand.push(...drawCardsFromElementDeck(state, cardsToDraw));
      state.turnPlayerIndex = state.attackerIndex;
      state.actionsTakenThisTurn = 0;
      state.consecutivePasses = 0;
      state.combatLog.push(
        `⚡ ¡EMPATE (${b0.finalScore} vs ${b1.finalScore})! Ambos jugadores sacan ${cardsToDraw} cartas más y el duelo continúa.`
      );
      return;
    }
  }

  const winnerIdx: 0 | 1 = b0.finalScore > b1.finalScore ? 0 : 1;
  const loserIdx: 0 | 1 = winnerIdx === 0 ? 1 : 0;
  const loserPlayer = state.players[loserIdx];
  const winnerSlot = winnerIdx === 0 ? slot0 : slot1;
  const loserSlot = loserIdx === 0 ? slot0 : slot1;
  const winnerChamp = winnerIdx === 0 ? champ0 : champ1;
  const loserChamp = loserIdx === 0 ? champ0 : champ1;

  const notes: string[] = [];
  let eliminatedText = `${loserChamp.name} (${loserPlayer.name}) fue eliminado.`;

  // Check Señuelo decoy protection
  if (loserPlayer.counters.senueloCount > 0) {
    loserPlayer.counters.senueloCount -= 1;
    eliminatedText = `🛡️ ¡El Señuelo de ${loserPlayer.name} se sacrificó para salvar a ${loserChamp.name}!`;
    notes.push(eliminatedText);
  } else {
    loserSlot.alive = false;
    loserPlayer.activeSlotId = null;
    notes.push(eliminatedText);
  }

  // Grito de guerra permanent stacking bonus on victory
  const hasGritoSkill = winnerChamp.skills.some((s) => s.text.toLowerCase().includes('grito de guerra'));
  if (winnerSlot.statuses.includes('grito_guerra') || hasGritoSkill) {
    winnerSlot.permAttackBonus += 1500;
    notes.push(`🔥 ¡Grito de Guerra! ${winnerChamp.name} gana +1500 de Daño permanente.`);
  }

  // Clear single-fight buff on both slots
  slot0.nextFightBuff = 0;
  slot1.nextFightBuff = 0;

  // Discard table cards & leftover hand cards (unless Plasma / Yun-Ro preserve up to 3 unused cores)
  for (const p of state.players) {
    for (const tc of p.tableCores) {
      state.discardPile.push({ uid: tc.uid, kind: 'core', coreType: tc.coreType, image: tc.image });
    }
    for (const ta of p.tableAbilities) {
      state.discardPile.push({ uid: ta.uid, kind: 'habilidad', abilityId: ta.abilityId });
    }
    p.tableCores = [];
    p.tableAbilities = [];

    const mySlot = p.index === 0 ? slot0 : slot1;
    const myCh = CHAMPIONS_BY_ID[mySlot.championId];
    const keeps3Cores = myCh?.skills.some((s) => s.text.toLowerCase().includes('conserva hasta 3 cores'));

    if (keeps3Cores && p.hand.length > 0) {
      const keptCores = p.hand.filter((c) => c.kind === 'core').slice(0, 3);
      const keptSet = new Set(keptCores.map((k) => k.uid));
      const discardedRest = p.hand.filter((c) => !keptSet.has(c.uid));
      state.discardPile.push(...discardedRest);
      p.hand = keptCores;
    } else {
      state.discardPile.push(...p.hand);
      p.hand = [];
    }

    // Reset temporary combat modifiers so surviving champion returns cleanly to Base!
    p.combatMods = createEmptyCombatMods();
  }

  state.lastResolution = {
    roundNumber: state.roundNumber,
    p0ChampionName: champ0.name,
    p1ChampionName: champ1.name,
    p0Score: b0.finalScore,
    p1Score: b1.finalScore,
    p0Breakdown: b0,
    p1Breakdown: b1,
    winnerIndex: winnerIdx,
    eliminatedSlotInfo: eliminatedText,
    notes,
  };

  state.combatLog.push(
    `🏆 Combate #${state.roundNumber}: ${winnerChamp.name} (${winnerIdx === 0 ? b0.finalScore : b1.finalScore}) venció a ${loserChamp.name} (${loserIdx === 0 ? b0.finalScore : b1.finalScore}).`
  );

  // Check Match Victory
  const p0Remaining = p0.team.filter((t) => t.alive).length;
  const p1Remaining = p1.team.filter((t) => t.alive).length;
  if (p0Remaining === 0 || p1Remaining === 0 || state.mode === 'tester') {
    state.winnerPlayerIndex = winnerIdx;
    state.phase = 'GAME_OVER';
    state.combatLog.push(`👑 ¡VICTORIA FINAL DE ${state.players[state.winnerPlayerIndex].name.toUpperCase()}!`);
  } else {
    state.phase = 'COMBAT_RESULT';
  }
}

export function getEligibleFighterSlots(player: PlayerMatchState): TeamChampionSlot[] {
  const frontAlive = player.team.filter((s) => s.alive && s.row === 'front');
  if (frontAlive.length > 0) return frontAlive;
  return player.team.filter((s) => s.alive && s.row === 'back');
}

export function applyPlayerAction(prevState: MatchState, playerIndex: 0 | 1, action: PlayerAction): MatchState {
  const state: MatchState = structuredClone(prevState);
  state.stateVersion += 1;
  const me = state.players[playerIndex];
  const opp = state.players[playerIndex === 0 ? 1 : 0];
  const dualMode = Boolean(state.settings?.dualAttackDefense);
  const cardsPerCombat = Math.max(5, Math.min(10, state.settings?.cardsPerCombat || 5));

  switch (action.type) {
    case 'SET_EXPANSIONS': {
      if (state.phase !== 'LOBBY' || playerIndex !== 0) return prevState;
      if (action.expansions.length === 0) return prevState;
      state.selectedExpansions = action.expansions;
      return state;
    }

    case 'SET_MATCH_SETTINGS': {
      if (state.phase !== 'LOBBY' || playerIndex !== 0) return prevState;
      state.settings = structuredClone(action.settings);
      return state;
    }

    case 'SET_PLAYER_NAME': {
      const clean = action.name.trim().slice(0, 22);
      if (clean) me.name = clean;
      return state;
    }

    case 'START_TESTER_COMBAT': {
      // Tester mode: 1 single 1v1 combat vs Bot in Normal Mode (no customization), with manual champion & manual cards/cores
      const cfg = action.config;
      const normalSettings = createDefaultMatchSettings();
      normalSettings.isTester = true;
      state.mode = 'tester';
      state.settings = normalSettings;
      state.selectedExpansions = ['exp1', 'exp2', 'exp3', 'exp4'];

      const myCid = CHAMPIONS_BY_ID[cfg.myChampionId] ? cfg.myChampionId : CHAMPIONS_CATALOG[0].id;
      const otherChamps = CHAMPIONS_CATALOG.filter((c) => c.id !== myCid);
      const botCid =
        cfg.botChampionId !== 'random' && CHAMPIONS_BY_ID[cfg.botChampionId]
          ? cfg.botChampionId
          : otherChamps[Math.floor(Math.random() * otherChamps.length)].id;

      state.players[0] = createEmptyPlayer(0, state.players[0].name || 'Tester', false);
      state.players[1] = createEmptyPlayer(1, 'Bot Tester', true);

      state.players[0].team = [
        {
          slotId: 'p0_tester_0',
          championId: myCid,
          row: 'front',
          alive: true,
          permAttackBonus: 0,
          permDefenseBonus: 0,
          permBaseAttackDelta: 0,
          permBaseDefenseDelta: 0,
          nextFightBuff: 0,
          statuses: [],
        },
      ];
      state.players[1].team = [
        {
          slotId: 'p1_tester_0',
          championId: botCid,
          row: 'front',
          alive: true,
          permAttackBonus: 0,
          permDefenseBonus: 0,
          permBaseAttackDelta: 0,
          permBaseDefenseDelta: 0,
          nextFightBuff: 0,
          statuses: [],
        },
      ];
      state.players[0].formationReady = true;
      state.players[1].formationReady = true;
      state.players[0].activeSlotId = 'p0_tester_0';
      state.players[1].activeSlotId = 'p1_tester_0';
      state.players[0].mulliganDone = true;
      state.players[1].mulliganDone = true;

      let deck = buildElementDeck(['exp1', 'exp2', 'exp3', 'exp4'], normalSettings);
      const manualHand: ElementCard[] = [];
      let manualCounter = 1;
      for (const item of cfg.handItems) {
        if (item.kind === 'core') {
          const foundIdx = deck.findIndex((c) => c.kind === 'core' && c.coreType === item.coreType);
          if (foundIdx >= 0) {
            manualHand.push(deck.splice(foundIdx, 1)[0]);
          } else {
            manualHand.push({
              uid: `tester_core_${item.coreType}_${manualCounter++}`,
              kind: 'core',
              coreType: item.coreType,
              image: CORE_IMAGES[item.coreType],
            });
          }
        } else {
          const foundIdx = deck.findIndex((c) => c.kind === 'habilidad' && c.abilityId === item.abilityId);
          if (foundIdx >= 0) {
            manualHand.push(deck.splice(foundIdx, 1)[0]);
          } else if (ABILITIES_BY_ID[item.abilityId]) {
            manualHand.push({
              uid: `tester_hab_${item.abilityId}_${manualCounter++}`,
              kind: 'habilidad',
              abilityId: item.abilityId,
            });
          }
        }
      }
      deck = shuffleArray(deck);
      state.elementDeck = deck;
      state.discardPile = [];
      state.reshuffleCount = 0;

      if (cfg.fillRandomToFive && manualHand.length < 5) {
        manualHand.push(...drawCardsFromElementDeck(state, 5 - manualHand.length));
      } else if (manualHand.length === 0) {
        manualHand.push(...drawCardsFromElementDeck(state, 5));
      }

      state.players[0].hand = manualHand;
      state.players[1].hand = drawCardsFromElementDeck(state, 5);
      state.roundNumber = 1;
      state.attackerIndex = 0;
      state.turnPlayerIndex = 0;
      state.actionsTakenThisTurn = 0;
      state.consecutivePasses = 0;
      state.lastResolution = null;
      state.winnerPlayerIndex = null;
      state.phase = 'COMBAT_TURN';
      state.combatLog = [
        `🧪 Modo Tester iniciado (1 Combate Normal): ${CHAMPIONS_BY_ID[myCid]?.name} vs ${CHAMPIONS_BY_ID[botCid]?.name}.`,
      ];
      return state;
    }

    case 'START_MATCH': {
      if (state.phase !== 'LOBBY') return prevState;
      const useCustomChamps =
        state.settings?.isCustom && state.settings.customChampionIds.length >= 20;
      const rawChampIds = useCustomChamps
        ? Array.from(new Set(state.settings.customChampionIds)).filter((id) => Boolean(CHAMPIONS_BY_ID[id]))
        : CHAMPIONS_CATALOG.filter((c) => state.selectedExpansions.includes(c.expansionId)).map((c) => c.id);

      const pool = shuffleArray(rawChampIds);
      const is10v10 = Boolean(state.settings?.extended10v10);
      const dealCount = is10v10 ? Math.min(14, Math.max(10, Math.floor(pool.length / 2))) : 10;
      const teamSize = is10v10 ? 10 : 5;

      state.players[0].dealtChampionIds = pool.slice(0, dealCount);
      state.players[1].dealtChampionIds = pool.slice(dealCount, dealCount * 2);
      state.championDeckIds = pool.slice(dealCount * 2);

      state.elementDeck = buildElementDeck(state.selectedExpansions, state.settings);
      state.discardPile = [];
      state.reshuffleCount = 0;
      state.roundNumber = 1;
      state.attackerIndex = Math.random() < 0.5 ? 0 : 1;
      state.phase = 'DRAFT_FORMATION';
      state.combatLog = [
        `Duelo iniciado${state.settings?.isCustom ? ' (Personalizado)' : ''}. Elige ${teamSize} campeones para tu formación.`,
      ];

      // If AI opponent, auto-build AI formation (3+2 in 5v5, 5+5 in 10v10)
      if (state.players[1].isAi) {
        const aiPick = state.players[1].dealtChampionIds.slice(0, teamSize);
        const frontCap = is10v10 ? 5 : 3;
        state.players[1].team = aiPick.map((cid, idx) => ({
          slotId: `p1_slot_${idx}`,
          championId: cid,
          row: idx < frontCap ? 'front' : 'back',
          alive: true,
          permAttackBonus: 0,
          permDefenseBonus: 0,
          permBaseAttackDelta: 0,
          permBaseDefenseDelta: 0,
          nextFightBuff: 0,
          statuses: [],
        }));
        state.players[1].formationReady = true;
      }
      return state;
    }

    case 'SUBMIT_FORMATION': {
      if (state.phase !== 'DRAFT_FORMATION') return prevState;
      const teamSize = state.settings?.extended10v10 ? 10 : 5;
      const { frontIds, backIds } = action;
      const combined = [...frontIds, ...backIds];
      if (frontIds.length < 1 || backIds.length < 1 || combined.length !== teamSize) return prevState;
      if (new Set(combined).size !== teamSize) return prevState;
      if (!combined.every((id) => me.dealtChampionIds.includes(id))) return prevState;

      const unchosen = me.dealtChampionIds.filter((id) => !combined.includes(id));
      state.championDeckIds = shuffleArray([...state.championDeckIds, ...unchosen]);

      me.team = [
        ...frontIds.map((cid, i) => ({
          slotId: `p${playerIndex}_front_${i}`,
          championId: cid,
          row: 'front' as const,
          alive: true,
          permAttackBonus: 0,
          permDefenseBonus: 0,
          permBaseAttackDelta: 0,
          permBaseDefenseDelta: 0,
          nextFightBuff: 0,
          statuses: [],
        })),
        ...backIds.map((cid, i) => ({
          slotId: `p${playerIndex}_back_${i}`,
          championId: cid,
          row: 'back' as const,
          alive: true,
          permAttackBonus: 0,
          permDefenseBonus: 0,
          permBaseAttackDelta: 0,
          permBaseDefenseDelta: 0,
          nextFightBuff: 0,
          statuses: [],
        })),
      ];
      me.formationReady = true;

      if (state.players[0].formationReady && state.players[1].formationReady) {
        state.phase = 'SELECT_FIGHTER';
        state.combatLog.push(
          `¡Formaciones listas! Moneda inicial: ${state.players[state.attackerIndex].name} juega primero.`
        );
        if (state.players[1].isAi) {
          const aiEligible = getEligibleFighterSlots(state.players[1]);
          if (aiEligible[0]) state.players[1].activeSlotId = aiEligible[0].slotId;
        }
      }
      return state;
    }

    case 'PICK_FIGHTER': {
      if (state.phase !== 'SELECT_FIGHTER') return prevState;
      const eligible = getEligibleFighterSlots(me);
      if (!eligible.some((s) => s.slotId === action.slotId)) return prevState;
      me.activeSlotId = action.slotId;

      if (state.players[0].activeSlotId && state.players[1].activeSlotId) {
        for (const p of state.players) {
          const need = Math.max(0, cardsPerCombat - p.hand.length);
          p.hand.push(...drawCardsFromElementDeck(state, need));
          if (p.frozenMulligan) {
            p.mulliganDone = true;
            p.frozenMulligan = false;
            state.combatLog.push(`❄️ ${p.name} está Congelado y no puede rebobinar su mano.`);
          } else {
            p.mulliganDone = false;
          }
        }
        state.phase = 'MULLIGAN';

        if (state.players[1].isAi && !state.players[1].mulliganDone) {
          state.players[1].mulliganDone = true;
        }
        if (state.players[0].mulliganDone && state.players[1].mulliganDone) {
          state.phase = 'COMBAT_TURN';
          state.turnPlayerIndex = state.attackerIndex;
          state.actionsTakenThisTurn = 0;
          state.consecutivePasses = 0;
        }
      }
      return state;
    }

    case 'DO_MULLIGAN': {
      if (state.phase !== 'MULLIGAN' || me.mulliganDone) return prevState;
      const toSwap = me.hand.filter((c) => action.discardUids.includes(c.uid));
      if (toSwap.length > 0) {
        const swapSet = new Set(toSwap.map((c) => c.uid));
        me.hand = me.hand.filter((c) => !swapSet.has(c.uid));
        const replacements = drawCardsFromElementDeck(state, toSwap.length);
        state.elementDeck = shuffleArray([...state.elementDeck, ...toSwap]);
        me.hand.push(...replacements);
        state.combatLog.push(`🔄 ${me.name} rebobinó ${toSwap.length} carta(s).`);
      } else {
        state.combatLog.push(`✋ ${me.name} conservó su mano inicial.`);
      }
      me.mulliganDone = true;

      if (state.players[0].mulliganDone && state.players[1].mulliganDone) {
        state.phase = 'COMBAT_TURN';
        state.turnPlayerIndex = state.attackerIndex;
        state.actionsTakenThisTurn = 0;
        state.consecutivePasses = 0;
      }
      return state;
    }

    case 'CHOOSE_COMBAT_STAT': {
      if (state.phase !== 'COMBAT_TURN' || dualMode) return prevState;
      if (me.combatMods.chosenStat !== null) return prevState;
      me.combatMods.chosenStat = action.stat;
      me.combatMods.buffTarget = action.stat;
      state.combatLog.push(
        `🎯 ${me.name} decidió jugar este combate con ${action.stat === 'ataque' ? 'ATAQUE 🔥' : 'DEFENSA 🍃'}.`
      );
      return state;
    }

    case 'PLAY_CORE': {
      if (state.phase !== 'COMBAT_TURN' || state.turnPlayerIndex !== playerIndex) return prevState;
      if (!dualMode && me.combatMods.chosenStat === null) return prevState;
      const idx = me.hand.findIndex((c) => c.uid === action.cardUid && c.kind === 'core');
      if (idx < 0) return prevState;
      const card = me.hand[idx];
      if (card.kind !== 'core') return prevState;

      const chosenType: CoreType =
        card.coreType === 'multicore' ? action.actingAs || 'multicore' : card.coreType;

      if (opp.combatMods.disabledEnemyCore && opp.combatMods.disabledEnemyCore === chosenType) {
        return prevState;
      }

      me.hand.splice(idx, 1);
      me.tableCores.push({
        uid: card.uid,
        coreType: card.coreType,
        actingAs: chosenType,
        image: card.image,
      });

      registerCorePlayedCounters(state, playerIndex, chosenType, card.coreType);

      const mySlot = me.team.find((s) => s.slotId === me.activeSlotId);
      const myChamp = mySlot ? CHAMPIONS_BY_ID[mySlot.championId] : null;
      if (myChamp && me.tableCores.length <= 6) {
        const pool = me.tableCores.map((c) => c.actingAs);
        for (const sk of myChamp.skills) {
          const low = sk.text.toLowerCase();
          if (low.includes('roba 1 carta del mazo') || low.includes('roba una carta al mazo') || low.includes('roba 2 cartas')) {
            const totalActs = countComboActivations(pool, sk.cores);
            const prefix = `drew_t${sk.tier}_r${state.roundNumber}_`;
            const prevDraws = mySlot!.statuses.filter((s) => s.startsWith(prefix)).length;
            if (totalActs > prevDraws) {
              const qty = low.includes('2 cartas') || low.includes('2 cores') ? 2 : 1;
              const newDraws = totalActs - prevDraws;
              me.hand.push(...drawCardsFromElementDeck(state, qty * newDraws));
              for (let k = prevDraws + 1; k <= totalActs; k++) {
                mySlot!.statuses.push(`${prefix}${k}`);
              }
              state.combatLog.push(`🃏 Habilidad de ${myChamp.name}: ${me.name} robó ${qty * newDraws} carta(s).`);
            }
          }
        }
      }

      state.actionsTakenThisTurn += 1;
      autoSyncBestBuffTarget(state, playerIndex);
      state.combatLog.push(
        card.coreType === 'multicore'
          ? `🟣 ${me.name} usó Carta Morada como ${
              chosenType === 'multicore' ? 'MORADA (MULTICORE)' : chosenType.toUpperCase()
            }.`
          : `🔹 ${me.name} bajó Core ${card.coreType.toUpperCase()}.`
      );
      return state;
    }

    case 'SACRIFICE_GREEN_ANNUL_RED': {
      if (state.phase !== 'COMBAT_TURN' || state.turnPlayerIndex !== playerIndex) return prevState;
      if (!dualMode && me.combatMods.chosenStat === null) return prevState;

      const enemyRedIdx = opp.tableCores.findIndex(
        (c) => c.uid === action.enemyRedTableUid && c.actingAs === 'ataque'
      );
      if (enemyRedIdx < 0) return prevState;

      const hIdx = me.hand.findIndex(
        (c) =>
          c.uid === action.myGreenCardUid &&
          c.kind === 'core' &&
          (c.coreType === 'defensa' || c.coreType === 'multicore')
      );
      if (hIdx < 0) return prevState;

      const [sacrificedCore] = me.hand.splice(hIdx, 1);
      const [annulledEnemyRed] = opp.tableCores.splice(enemyRedIdx, 1);

      state.discardPile.push(sacrificedCore);
      state.discardPile.push({
        uid: annulledEnemyRed.uid,
        kind: 'core',
        coreType: annulledEnemyRed.coreType,
        image: annulledEnemyRed.image,
      });

      const oppPoolAfter = opp.tableCores.map((c) => c.actingAs);
      const sharedPoolAfter = [...oppPoolAfter, ...me.tableCores.map((c) => c.actingAs)];
      const remainingEnemyAbilities = [];
      const annulledAbilityNames: string[] = [];
      for (const ta of opp.tableAbilities) {
        const def = ABILITIES_BY_ID[ta.abilityId];
        if (def && def.cores.includes('ataque')) {
          const txt = def.text.toLowerCase();
          const shared =
            txt.includes('combinación aparece en mesa') ||
            txt.includes('combinacion aparece en mesa') ||
            def.cores.length >= 4;
          const stillValid =
            countComboActivations(
              shared ? sharedPoolAfter : oppPoolAfter,
              def.cores,
              me.combatMods.disabledEnemyCore
            ) > 0;
          if (!stillValid) {
            state.discardPile.push({ uid: ta.uid, kind: 'habilidad', abilityId: ta.abilityId });
            annulledAbilityNames.push(def.name);
            continue;
          }
        }
        remainingEnemyAbilities.push(ta);
      }
      opp.tableAbilities = remainingEnemyAbilities;

      me.combatMods.combosInterrupted += 1;
      state.actionsTakenThisTurn += 1;
      autoSyncBestBuffTarget(state, 0);
      autoSyncBestBuffTarget(state, 1);
      const usedPurple = sacrificedCore.kind === 'core' && sacrificedCore.coreType === 'multicore';
      const extraCancelled =
        annulledAbilityNames.length > 0 ? ` (también se anuló: ${annulledAbilityNames.join(', ')})` : '';
      state.combatLog.push(
        `🛡️💥 ¡${me.name} usó ${usedPurple ? 'una Carta Morada (como Verde)' : 'una Carta Verde'} de su mano para eliminar una Roja de ${opp.name}${extraCancelled}!`
      );
      return state;
    }

    case 'PLAY_ABILITY': {
      if (state.phase !== 'COMBAT_TURN' || state.turnPlayerIndex !== playerIndex) return prevState;
      if (!dualMode && me.combatMods.chosenStat === null) return prevState;
      const hIdx = me.hand.findIndex((c) => c.uid === action.cardUid && c.kind === 'habilidad');
      if (hIdx < 0) return prevState;
      const card = me.hand[hIdx];
      if (card.kind !== 'habilidad') return prevState;

      const check = canPlayAbilityCard(state, playerIndex, card.abilityId);
      if (!check.ok) return prevState;

      me.hand.splice(hIdx, 1);
      me.tableAbilities.push({
        uid: card.uid,
        abilityId: card.abilityId,
        choiceMeta: action.targetMeta,
      });

      const def = ABILITIES_BY_ID[card.abilityId];
      state.combatLog.push(`✨ ${me.name} activó la Habilidad: ${def?.name || card.abilityId}!`);
      executeImmediateAbilitySideEffects(state, playerIndex, card.abilityId, action.targetMeta);

      state.actionsTakenThisTurn += 1;
      autoSyncBestBuffTarget(state, playerIndex);
      return state;
    }

    case 'DISCARD_HAND_ABILITY_FOR_BUFF': {
      if (state.phase !== 'COMBAT_TURN' || state.turnPlayerIndex !== playerIndex) return prevState;
      if (!dualMode && me.combatMods.chosenStat === null) return prevState;
      const hIdx = me.hand.findIndex((c) => c.uid === action.cardUid && c.kind === 'habilidad');
      if (hIdx < 0) return prevState;
      const [discarded] = me.hand.splice(hIdx, 1);
      state.discardPile.push(discarded);
      me.combatMods.abilitiesDiscarded += 1;
      state.actionsTakenThisTurn += 1;
      autoSyncBestBuffTarget(state, playerIndex);
      state.combatLog.push(`🔥 ${me.name} desechó una carta de Habilidad para potenciar sus técnicas.`);
      return state;
    }

    case 'SET_BUFF_TARGET': {
      if (!dualMode && me.combatMods.chosenStat === null) {
        me.combatMods.chosenStat = action.target;
      }
      me.combatMods.buffTarget = me.combatMods.chosenStat || action.target;
      return state;
    }

    case 'ACTIVATE_READY_COUNTER': {
      if (state.phase !== 'COMBAT_TURN' || state.turnPlayerIndex !== playerIndex) return prevState;
      if (!dualMode && me.combatMods.chosenStat === null) return prevState;
      if (action.counter === 'hypernova' && me.counters.hypernovaActive && me.counters.hypernovaCount >= 5) {
        me.counters.hypernovaActive = false;
        me.counters.hypernovaCount = 0;
        me.combatMods.bonusAttack += 8000;
        state.actionsTakenThisTurn += 1;
        state.combatLog.push(`☄️ ¡HYPERNOVA DESATADA POR ${me.name.toUpperCase()}! +8000 de Daño.`);
      } else if (
        action.counter === 'velocidadDios' &&
        me.counters.velocidadDiosActive &&
        me.counters.velocidadDiosCount >= 5
      ) {
        me.counters.velocidadDiosActive = false;
        me.counters.velocidadDiosCount = 0;
        me.combatMods.perfectEvasion = true;
        state.actionsTakenThisTurn += 1;
        state.combatLog.push(`⚡ ¡VELOCIDAD DE DIOS! ${me.name} activa evasión perfecta en este combate.`);
      } else if (action.counter === 'chiveo' && me.counters.chiveoActive && me.counters.chiveoCount >= 4) {
        me.counters.chiveoActive = false;
        me.counters.chiveoCount = 0;
        me.combatMods.halveEnemyScore = true;
        state.actionsTakenThisTurn += 1;
        state.combatLog.push(`🐔 ¡MAGIA CHIVÉTICA! El campeón de ${opp.name} se convierte en gallina (valores a la mitad).`);
      } else if (
        action.counter === 'arborificacion' &&
        me.counters.arborificacionActive &&
        me.counters.arborificacionCount >= 5
      ) {
        me.counters.arborificacionActive = false;
        me.counters.arborificacionCount = 0;
        const target =
          opp.team.find((s) => s.alive && s.slotId === action.targetSlotId) ||
          opp.team.find((s) => s.alive && s.slotId !== opp.activeSlotId) ||
          opp.team.find((s) => s.alive);
        if (target && !target.statuses.includes('inmunidad')) {
          target.alive = false;
          state.combatLog.push(
            `🌳 ¡ARBORIFICACIÓN! ${CHAMPIONS_BY_ID[target.championId]?.name} de ${opp.name} fue convertido en árbol y eliminado!`
          );
          if (opp.team.filter((t) => t.alive).length === 0) {
            state.winnerPlayerIndex = playerIndex;
            state.phase = 'GAME_OVER';
            return state;
          }
          if (opp.activeSlotId === target.slotId) {
            const nextAlive = getEligibleFighterSlots(opp)[0];
            if (nextAlive) opp.activeSlotId = nextAlive.slotId;
          }
        }
        state.actionsTakenThisTurn += 1;
      }
      return state;
    }

    case 'END_COMBAT_SUBTURN': {
      if (state.phase !== 'COMBAT_TURN' || state.turnPlayerIndex !== playerIndex) return prevState;
      const playedAnything = state.actionsTakenThisTurn > 0;
      if (!playedAnything) {
        state.consecutivePasses += 1;
        state.combatLog.push(`⏭️ ${me.name} pasó sin jugar más cartas.`);
      } else {
        state.consecutivePasses = 0;
      }

      const bothHandsEmpty = state.players[0].hand.length === 0 && state.players[1].hand.length === 0;
      if (state.consecutivePasses >= 2 || (bothHandsEmpty && (playerIndex !== state.attackerIndex || state.consecutivePasses >= 1))) {
        resolveCombatClash(state);
        return state;
      }

      state.turnPlayerIndex = playerIndex === 0 ? 1 : 0;
      state.actionsTakenThisTurn = 0;
      return state;
    }

    case 'ACKNOWLEDGE_COMBAT_RESULT': {
      if (state.phase !== 'COMBAT_RESULT') return prevState;
      state.roundNumber += 1;
      state.attackerIndex = state.attackerIndex === 0 ? 1 : 0;
      state.lastResolution = null;

      for (const p of state.players) {
        for (const s of p.team) {
          s.statuses = s.statuses.filter((st) => !st.startsWith('drew_'));
        }
        const eligible = getEligibleFighterSlots(p);
        if (eligible.length === 1) {
          p.activeSlotId = eligible[0].slotId;
        } else {
          p.activeSlotId = null;
        }
      }

      if (state.players[1].isAi && !state.players[1].activeSlotId) {
        const aiElig = getEligibleFighterSlots(state.players[1]);
        if (aiElig[0]) state.players[1].activeSlotId = aiElig[0].slotId;
      }

      if (state.players[0].activeSlotId && state.players[1].activeSlotId) {
        for (const p of state.players) {
          const need = Math.max(0, cardsPerCombat - p.hand.length);
          p.hand.push(...drawCardsFromElementDeck(state, need));
          if (p.frozenMulligan) {
            p.mulliganDone = true;
            p.frozenMulligan = false;
          } else {
            p.mulliganDone = p.isAi ? true : false;
          }
        }
        state.phase = 'MULLIGAN';
        if (state.players[0].mulliganDone && state.players[1].mulliganDone) {
          state.phase = 'COMBAT_TURN';
          state.turnPlayerIndex = state.attackerIndex;
          state.actionsTakenThisTurn = 0;
          state.consecutivePasses = 0;
        }
      } else {
        state.phase = 'SELECT_FIGHTER';
      }

      state.combatLog.push(
        `⚔️ Preparando Combate #${state.roundNumber}. Ahora ${state.players[state.attackerIndex].name} juega primero.`
      );
      return state;
    }

    case 'REMATCH': {
      const fresh = createInitialMatchState({
        roomCode: state.roomCode,
        mode: state.mode === 'tester' ? 'ai' : state.mode,
        hostName: state.players[0].name,
        guestName: state.players[1].name,
        expansions: state.selectedExpansions,
        settings: state.mode === 'tester' ? createDefaultMatchSettings() : state.settings,
      });
      fresh.stateVersion = state.stateVersion + 1;
      return applyPlayerAction(fresh, 0, { type: 'START_MATCH' });
    }
  }
}

/**
 * Tactical AI decision maker for solo / custom / tester modes
 */
export function computeAiNextAction(state: MatchState): PlayerAction | null {
  const ai = state.players[1];
  const human = state.players[0];
  if (!ai.isAi) return null;
  const dualMode = Boolean(state.settings?.dualAttackDefense);

  if (state.phase === 'SELECT_FIGHTER' && !ai.activeSlotId) {
    const elig = getEligibleFighterSlots(ai);
    if (elig[0]) return { type: 'PICK_FIGHTER', slotId: elig[0].slotId };
  }

  if (state.phase === 'MULLIGAN' && !ai.mulliganDone) {
    return { type: 'DO_MULLIGAN', discardUids: [] };
  }

  if (state.phase === 'COMBAT_TURN' && state.turnPlayerIndex === 1) {
    const slot = ai.team.find((s) => s.slotId === ai.activeSlotId);
    const champ = slot ? CHAMPIONS_BY_ID[slot.championId] : null;

    // 0. Choose single combat stat unless Dual Attack+Defense mode is active
    if (!dualMode && ai.combatMods.chosenStat === null) {
      const reds = ai.hand.filter((c) => c.kind === 'core' && c.coreType === 'ataque').length;
      const greens = ai.hand.filter((c) => c.kind === 'core' && c.coreType === 'defensa').length;
      const purples = ai.hand.filter((c) => c.kind === 'core' && c.coreType === 'multicore').length;
      const baseAtk = champ?.baseAttack ?? 1500;
      const baseDef = champ?.baseDefense ?? 1500;
      const estAtk = (reds + purples) * baseAtk + (reds > 0 || purples > 0 ? 200 : 0);
      const estDef = (greens + purples) * baseDef + (greens > 0 || purples > 0 ? 200 : 0);
      const stat: 'ataque' | 'defensa' =
        estDef > estAtk || (estDef === estAtk && baseDef > baseAtk) ? 'defensa' : 'ataque';
      return { type: 'CHOOSE_COMBAT_STAT', stat };
    }

    const chosenStat = ai.combatMods.chosenStat;

    // 1. Check if AI has a Green core in hand and Human has an active Red core worth eliminating
    const humanRed = human.tableCores.find((c) => c.actingAs === 'ataque');
    const aiGreenHand = ai.hand.find((c) => c.kind === 'core' && c.coreType === 'defensa');
    if (
      humanRed &&
      aiGreenHand &&
      (!dualMode && (chosenStat === 'ataque' || human.combatMods.chosenStat === 'ataque' || human.tableCores.length >= 2))
    ) {
      return {
        type: 'SACRIFICE_GREEN_ANNUL_RED',
        myGreenCardUid: aiGreenHand.uid,
        enemyRedTableUid: humanRed.uid,
      };
    }

    // 2. Play any playable Ability card in hand
    for (const c of ai.hand) {
      if (c.kind === 'habilidad' && canPlayAbilityCard(state, 1, c.abilityId).ok) {
        return { type: 'PLAY_ABILITY', cardUid: c.uid };
      }
    }

    // 3. Play useful Cores from hand
    const neededComboCores = new Set<CoreType>();
    if (champ) {
      for (const sk of champ.skills) {
        for (const req of sk.cores) neededComboCores.add(req);
      }
    }
    for (const h of ai.hand) {
      if (h.kind === 'habilidad') {
        const def = ABILITIES_BY_ID[h.abilityId];
        if (def) for (const req of def.cores) neededComboCores.add(req);
      }
    }

    const nextCore = ai.hand.find((c) => {
      if (c.kind !== 'core') return false;
      if (dualMode) return true;
      if (c.coreType === 'multicore') return true;
      if (c.coreType === chosenStat) return true;
      if (neededComboCores.has(c.coreType)) return true;
      if (c.coreType === 'defensa' && chosenStat === 'ataque') return false;
      if (c.coreType === 'ataque' && chosenStat === 'defensa') return false;
      return true;
    });

    if (nextCore && nextCore.kind === 'core') {
      let actingAs: CoreType = nextCore.coreType;
      if (nextCore.coreType === 'multicore') {
        const alreadyHasPurple = ai.tableCores.some((tc) => tc.actingAs === 'multicore');
        if (neededComboCores.has('multicore') && !alreadyHasPurple) {
          actingAs = 'multicore';
        } else if (dualMode) {
          actingAs = champ && champ.baseDefense > champ.baseAttack ? 'defensa' : 'ataque';
        } else {
          actingAs = chosenStat || 'ataque';
        }
      }
      return { type: 'PLAY_CORE', cardUid: nextCore.uid, actingAs };
    }

    // 4. Otherwise end subturn
    return { type: 'END_COMBAT_SUBTURN' };
  }

  return null;
}
