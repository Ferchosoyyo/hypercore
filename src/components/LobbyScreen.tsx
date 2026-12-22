import { assetUrl } from '../assetUrl';
import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  BookOpen,
  Bot,
  Check,
  Copy,
  FlaskConical,
  Layers,
  Play,
  Plus,
  ScrollText,
  Sliders,
  Sparkles,
  Swords,
  Trash2,
  Users,
  Wifi,
} from 'lucide-react';
import { ABILITIES_BY_ID, ABILITIES_CATALOG, CHAMPIONS_BY_ID, CHAMPIONS_CATALOG, EXPANSIONS_META } from '../data/catalog';
import { CURRENT_VERSION } from '../data/changelog';
import type { ConnectionStatus } from '../net/multiplayer';
import { normalizeRoomCode } from '../net/multiplayer';
import type { CoreType, ExpansionId, MatchSettings, TesterSetupConfig } from '../types/game';
import type { InspectTarget } from './CardInspectModal';
import { CORE_COLOR_NAMES, CoreBadge } from './CoreIcons';

interface LobbyScreenProps {
  playerName: string;
  onChangePlayerName: (name: string) => void;
  selectedExpansions: ExpansionId[];
  onToggleExpansion: (expId: ExpansionId) => void;
  onSelectAllExpansions: () => void;
  customSettings: MatchSettings;
  onChangeCustomSettings: (next: MatchSettings) => void;
  activeSessionRole: 'none' | 'host' | 'guest' | 'ai' | 'tester';
  roomCode: string;
  connStatus: ConnectionStatus | null;
  opponentName: string;
  activeMatchSettings?: MatchSettings;
  onCreateMultiplayerRoom: (useCustom: boolean) => void;
  onJoinMultiplayerRoom: (code: string) => void;
  onStartMultiplayerMatch: () => void;
  onStartAiPractice: (useCustom: boolean) => void;
  onStartTesterCombat: (config: TesterSetupConfig) => void;
  onLeaveRoom: () => void;
  onOpenGallery: () => void;
  onOpenRules: () => void;
  onOpenChangelog: () => void;
  onInspect: (target: InspectTarget) => void;
}

type MenuView = 'home' | 'play_menu';
type PlayTab = 'multiplayer' | 'ai' | 'custom' | 'tester';

const ALL_CORES: CoreType[] = ['ataque', 'defensa', 'inteligencia', 'velocidad', 'multicore'];

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  playerName,
  onChangePlayerName,
  selectedExpansions,
  onToggleExpansion,
  onSelectAllExpansions,
  customSettings,
  onChangeCustomSettings,
  activeSessionRole,
  roomCode,
  connStatus,
  opponentName,
  activeMatchSettings,
  onCreateMultiplayerRoom,
  onJoinMultiplayerRoom,
  onStartMultiplayerMatch,
  onStartAiPractice,
  onStartTesterCombat,
  onLeaveRoom,
  onOpenGallery,
  onOpenRules,
  onOpenChangelog,
  onInspect,
}) => {
  const [menuView, setMenuView] = useState<MenuView>('home');
  const [playTab, setPlayTab] = useState<PlayTab>('multiplayer');
  const [joinInput, setJoinInput] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  // Custom mode local helpers
  const [useCustomChampPool, setUseCustomChampPool] = useState<boolean>(
    customSettings.customChampionIds.length >= 20
  );
  const [champSearch, setChampSearch] = useState('');
  const [abilitySearch, setAbilitySearch] = useState('');

  // Tester mode state
  const [testerChampId, setTesterChampId] = useState<string>(CHAMPIONS_CATALOG[0]?.id || 'exp1_camp_01');
  const [testerBotChampId, setTesterBotChampId] = useState<string>('random');
  const [testerChampQuery, setTesterChampQuery] = useState('');
  const [testerAbilityId, setTesterAbilityId] = useState<string>(ABILITIES_CATALOG[0]?.id || 'exp1_hab_01');
  const [testerFillFive, setTesterFillFive] = useState<boolean>(false);
  const [testerHand, setTesterHand] = useState<TesterSetupConfig['handItems']>([
    { kind: 'core', coreType: 'defensa' },
    { kind: 'core', coreType: 'defensa' },
    { kind: 'core', coreType: 'inteligencia' },
    { kind: 'core', coreType: 'multicore' },
  ]);

  const shareUrl = roomCode ? `${window.location.origin}${window.location.pathname}?room=${roomCode}` : '';

  useEffect(() => {
    if (!shareUrl) {
      setQrDataUrl('');
      return;
    }
    let cancelled = false;
    QRCode.toDataURL(shareUrl, { width: 220, margin: 1 })
      .then((url) => {
        if (!cancelled) setQrDataUrl(url);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [shareUrl]);

  const handleCopyShareLink = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const filteredCustomChamps = useMemo(() => {
    const q = champSearch.trim().toLowerCase();
    return CHAMPIONS_CATALOG.filter((c) => !q || c.name.toLowerCase().includes(q));
  }, [champSearch]);

  const filteredCustomAbilities = useMemo(() => {
    const q = abilitySearch.trim().toLowerCase();
    return ABILITIES_CATALOG.filter((a) => !q || a.name.toLowerCase().includes(q) || a.text.toLowerCase().includes(q));
  }, [abilitySearch]);

  const filteredTesterChamps = useMemo(() => {
    const q = testerChampQuery.trim().toLowerCase();
    return CHAMPIONS_CATALOG.filter((c) => !q || c.name.toLowerCase().includes(q));
  }, [testerChampQuery]);

  const toggleCustomChampion = (id: string) => {
    const exists = customSettings.customChampionIds.includes(id);
    const nextIds = exists
      ? customSettings.customChampionIds.filter((x) => x !== id)
      : [...customSettings.customChampionIds, id];
    onChangeCustomSettings({ ...customSettings, isCustom: true, customChampionIds: nextIds });
  };

  const pickRandomChampions = (qty: number) => {
    const copy = [...CHAMPIONS_CATALOG.map((c) => c.id)];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    setUseCustomChampPool(true);
    onChangeCustomSettings({ ...customSettings, isCustom: true, customChampionIds: copy.slice(0, qty) });
  };

  const toggleCustomAbility = (id: string) => {
    const exists = customSettings.customAbilityIds.includes(id);
    const nextIds = exists
      ? customSettings.customAbilityIds.filter((x) => x !== id)
      : [...customSettings.customAbilityIds, id];
    onChangeCustomSettings({
      ...customSettings,
      isCustom: true,
      abilityMode: 'custom',
      customAbilityIds: nextIds,
    });
  };

  const customChampValid = !useCustomChampPool || customSettings.customChampionIds.length >= 20;

  const renderExpansionSelector = () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.4rem' }}>
        <span className="field-label">Expansiones Activas ({selectedExpansions.length}/4)</span>
        <button type="button" className="btn btn-ghost btn-sm" onClick={onSelectAllExpansions}>
          Usar las 4 Expansiones
        </button>
      </div>
      <div className="expansion-grid">
        {EXPANSIONS_META.map((exp) => {
          const checked = selectedExpansions.includes(exp.id);
          return (
            <label key={exp.id} className={`expansion-option ${checked ? 'active' : ''}`}>
              <input
                type="checkbox"
                checked={checked}
                onChange={() => onToggleExpansion(exp.id)}
              />
              <span>
                <strong style={{ display: 'block', fontSize: '0.86rem', color: 'var(--text-ivory)' }}>{exp.name}</strong>
                <span style={{ fontSize: '0.73rem', color: 'var(--text-sand)' }}>{exp.subtitle}</span>
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );

  // If currently inside an active Multiplayer Waiting Room (Host or Guest), show the Room Lobby directly!
  if (activeSessionRole === 'host' || activeSessionRole === 'guest') {
    const st = activeMatchSettings;
    return (
      <main className="lobby-wrap">
        <section className="stone-plate lobby-panel" style={{ maxInlineSize: '46rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
            <div>
              <span className="badge-chip gold">
                {st?.isCustom ? '⚙️ Sala Multijugador Personalizada' : '🌐 Sala Multijugador Normal'}
              </span>
              <h1 style={{ fontSize: '1.35rem', color: 'var(--gold-bright)', marginTop: '0.35rem' }}>
                Sala de Duelo · Código {roomCode}
              </h1>
            </div>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onLeaveRoom}>
              <ArrowLeft size={15} aria-hidden="true" /> Salir de la Sala
            </button>
          </div>

          {activeSessionRole === 'host' && (
            <div className="qr-room-box">
              {qrDataUrl && <img src={qrDataUrl} alt={`QR Sala ${roomCode}`} className="qr-img" />}
              <div className="room-code-display">{roomCode}</div>
              <div style={{ fontSize: '0.83rem', color: 'var(--text-sand)', textAlign: 'center' }}>
                Escanea el QR con el teléfono o ingresa el código <strong>{roomCode}</strong> en el segundo dispositivo.
              </div>
              <button type="button" className="btn btn-sm" onClick={handleCopyShareLink}>
                {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                {copied ? 'Enlace copiado' : 'Copiar enlace directo'}
              </button>
            </div>
          )}

          {/* Rules Summary Box */}
          <div className="skill-detail-box" style={{ marginBottom: 0 }}>
            <strong style={{ color: 'var(--gold-bright)', fontSize: '0.86rem' }}>Configuración del Duelo:</strong>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginTop: '0.4rem' }}>
              <span className="badge-chip">
                {st?.extended10v10 ? '10 vs. 10 Campeones (Extendido)' : '5 vs. 5 Campeones (Normal)'}
              </span>
              <span className="badge-chip">{st?.cardsPerCombat || 5} cartas por combate</span>
              <span className="badge-chip">
                {st?.dualAttackDefense ? '🔥+🍃 Ataque y Defensa sumados' : '🔥/🍃 Una sola estadística'}
              </span>
              <span className="badge-chip">
                {(st?.turnTimerSeconds ?? 60) === 0 ? '⏳ Tiempo libre' : `⏱️ ${st?.turnTimerSeconds ?? 60}s por turno`}
              </span>
              <span className="badge-chip">
                {st?.isCustom && st.abilityMode === 'none'
                  ? 'Sin cartas de Habilidad'
                  : st?.isCustom && st.abilityMode === 'count'
                    ? `${st.abilityCount} Habilidades`
                    : st?.isCustom && st.abilityMode === 'custom'
                      ? `${st.customAbilityIds.length} Habilidades elegidas`
                      : `${selectedExpansions.length * 20} Habilidades`}
              </span>
            </div>
          </div>

          <div
            className="skill-detail-box"
            style={{
              marginBottom: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '0.5rem',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.45rem', fontWeight: 600 }}>
              <Wifi size={16} color={connStatus?.peerConnected ? 'var(--success-emerald)' : 'var(--gold-primary)'} />
              {connStatus?.peerConnected
                ? `Conectado con ${opponentName || 'Rival'}`
                : activeSessionRole === 'host'
                  ? 'Esperando que se una el segundo dispositivo...'
                  : 'Conectando con el anfitrión de la sala...'}
            </span>
            {activeSessionRole === 'host' && (
              <button
                id="btn-start-multiplayer"
                type="button"
                className="btn btn-gold"
                disabled={!connStatus?.peerConnected}
                onClick={onStartMultiplayerMatch}
              >
                <Swords size={17} aria-hidden="true" /> Iniciar Duelo
              </button>
            )}
          </div>
        </section>
      </main>
    );
  }

  // View 1: Clean Home Splash Screen with main "JUGAR" button
  if (menuView === 'home') {
    return (
      <main className="lobby-wrap">
        <section className="stone-plate lobby-panel home-center-card">
          <div className="lobby-hero">
            <img src={assetUrl('/logo.png')} alt="HYPERCORE" className="lobby-hero-logo" />
            <span className="badge-chip gold" style={{ fontSize: '0.76rem', letterSpacing: '0.09em' }}>
              HYPERCORE {CURRENT_VERSION}
            </span>
            <p style={{ maxInlineSize: '32rem' }}>
              Juego estratégico de duelos de campeones y combinaciones elementales para navegador y teléfono.
            </p>
          </div>

          <div style={{ maxInlineSize: '22rem', inlineSize: '100%', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            <div>
              <label htmlFor="player-nickname" className="field-label">
                Tu Nombre de Jugador
              </label>
              <input
                id="player-nickname"
                type="text"
                className="text-input"
                style={{ width: '100%', marginTop: '0.25rem', textAlign: 'center', fontWeight: 600 }}
                placeholder="Ej. Guardián Ancestral"
                maxLength={22}
                value={playerName}
                onChange={(e) => onChangePlayerName(e.target.value)}
              />
            </div>

            <button
              id="btn-main-play"
              type="button"
              className="btn btn-gold home-play-cta"
              onClick={() => setMenuView('play_menu')}
            >
              <Play size={22} fill="currentColor" aria-hidden="true" /> JUGAR
            </button>

            {/* Quick Join by Room Code right from Home if a friend already shared a code */}
            <div style={{ display: 'flex', gap: '0.4rem' }}>
              <input
                type="text"
                className="text-input"
                style={{ flex: 1, textTransform: 'uppercase', letterSpacing: '0.1em', textAlign: 'center' }}
                placeholder="¿Tienes código de sala?"
                maxLength={8}
                value={joinInput}
                onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
              />
              <button
                type="button"
                className="btn btn-sm"
                disabled={normalizeRoomCode(joinInput).length < 4}
                onClick={() => onJoinMultiplayerRoom(joinInput)}
              >
                Unirse
              </button>
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.55rem', paddingTop: '0.35rem', borderTop: '1px solid var(--bronze-trim)' }}>
            <button id="btn-home-changelog" type="button" className="btn btn-sm" onClick={onOpenChangelog}>
              <ScrollText size={15} aria-hidden="true" /> Novedades ({CURRENT_VERSION})
            </button>
            <button id="btn-home-gallery" type="button" className="btn btn-sm" onClick={onOpenGallery}>
              <Layers size={15} aria-hidden="true" /> Cartas (160)
            </button>
            <button id="btn-home-rules" type="button" className="btn btn-sm" onClick={onOpenRules}>
              <BookOpen size={15} aria-hidden="true" /> Reglas
            </button>
          </div>
        </section>
      </main>
    );
  }

  // View 2: Play Mode Selection Hub (Multijugador, Vs IA, Personalizado, Tester)
  const selectedTesterChamp = CHAMPIONS_BY_ID[testerChampId] || CHAMPIONS_CATALOG[0];

  return (
    <main className="lobby-wrap">
      <section className="stone-plate lobby-panel">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '0.6rem' }}>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setMenuView('home')}>
            <ArrowLeft size={16} aria-hidden="true" /> Volver al Inicio
          </button>
          <h1 style={{ fontSize: '1.2rem', color: 'var(--gold-bright)', margin: 0 }}>Selecciona Modo de Juego</h1>
          <span className="badge-chip gold">{playerName.trim() || 'Jugador 1'}</span>
        </div>

        {/* 4 Mode Selector Tabs */}
        <div className="play-mode-tabs" role="tablist" aria-label="Modos de juego">
          <button
            id="tab-mode-multiplayer"
            type="button"
            role="tab"
            aria-selected={playTab === 'multiplayer'}
            className={`mode-tab-card ${playTab === 'multiplayer' ? 'active' : ''}`}
            onClick={() => setPlayTab('multiplayer')}
          >
            <Users size={20} aria-hidden="true" />
            <strong>Multijugador</strong>
            <span>2 dispositivos · Código / QR</span>
          </button>

          <button
            id="tab-mode-ai"
            type="button"
            role="tab"
            aria-selected={playTab === 'ai'}
            className={`mode-tab-card ${playTab === 'ai' ? 'active' : ''}`}
            onClick={() => setPlayTab('ai')}
          >
            <Bot size={20} aria-hidden="true" />
            <strong>Vs. IA</strong>
            <span>Duelo normal 5 vs. 5</span>
          </button>

          <button
            id="tab-mode-custom"
            type="button"
            role="tab"
            aria-selected={playTab === 'custom'}
            className={`mode-tab-card ${playTab === 'custom' ? 'active' : ''}`}
            onClick={() => setPlayTab('custom')}
          >
            <Sliders size={20} aria-hidden="true" />
            <strong>Personalizado</strong>
            <span>10vs10 · Mano 5-10 · Atk+Def</span>
          </button>

          <button
            id="tab-mode-tester"
            type="button"
            role="tab"
            aria-selected={playTab === 'tester'}
            className={`mode-tab-card ${playTab === 'tester' ? 'active' : ''}`}
            onClick={() => setPlayTab('tester')}
          >
            <FlaskConical size={20} aria-hidden="true" />
            <strong>Tester</strong>
            <span>1 combate · Mano manual</span>
          </button>
        </div>

        {/* TAB 1: MULTIJUGADOR NORMAL */}
        {playTab === 'multiplayer' && (
          <div className="lobby-card" style={{ gap: '0.9rem' }}>
            <h2 style={{ fontSize: '1.05rem', color: 'var(--gold-bright)', margin: 0 }}>
              Multijugador en Tiempo Real (Modo Normal · 5 vs. 5)
            </h2>
            {renderExpansionSelector()}

            <div className="lobby-columns" style={{ marginTop: '0.2rem' }}>
              <div className="skill-detail-box" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <strong style={{ color: 'var(--gold-bright)' }}>Crear Nueva Sala</strong>
                <p style={{ margin: 0, fontSize: '0.83rem', color: 'var(--text-sand)' }}>
                  Genera un código de 4 letras y un código QR para que tu rival se conecte desde su teléfono o navegador.
                </p>
                <button
                  id="btn-create-room"
                  type="button"
                  className="btn btn-gold"
                  onClick={() => onCreateMultiplayerRoom(false)}
                >
                  <Users size={17} aria-hidden="true" /> Crear Sala Multijugador
                </button>
              </div>

              <div className="skill-detail-box" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <strong style={{ color: 'var(--gold-bright)' }}>Unirse a una Sala Existente</strong>
                <p style={{ margin: 0, fontSize: '0.83rem', color: 'var(--text-sand)' }}>
                  Ingresa el código de 4 caracteres compartido por el anfitrión (funciona con salas normales y personalizadas).
                </p>
                <div style={{ display: 'flex', gap: '0.45rem' }}>
                  <input
                    id="input-join-code"
                    type="text"
                    className="text-input"
                    style={{ flex: 1, textTransform: 'uppercase', letterSpacing: '0.12em', fontWeight: 700 }}
                    placeholder="Ej. 8K4P"
                    maxLength={8}
                    value={joinInput}
                    onChange={(e) => setJoinInput(e.target.value.toUpperCase())}
                  />
                  <button
                    id="btn-join-room"
                    type="button"
                    className="btn btn-gold"
                    disabled={normalizeRoomCode(joinInput).length < 4}
                    onClick={() => onJoinMultiplayerRoom(joinInput)}
                  >
                    Unirse
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: VS IA NORMAL */}
        {playTab === 'ai' && (
          <div className="lobby-card" style={{ gap: '0.9rem' }}>
            <h2 style={{ fontSize: '1.05rem', color: 'var(--gold-bright)', margin: 0 }}>
              Duelo contra Guardián IA (Modo Normal · 5 vs. 5)
            </h2>
            <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-sand)' }}>
              Recibes 10 campeones al azar, eliges 5 para tu formación (Frontal y Retaguardia), robas 5 cartas por combate y eliges activar Ataque o Defensa en cada enfrentamiento.
            </p>
            {renderExpansionSelector()}
            <button
              id="btn-start-ai-normal"
              type="button"
              className="btn btn-gold"
              style={{ alignSelf: 'flex-start', padding: '0.75rem 1.4rem' }}
              onClick={() => onStartAiPractice(false)}
            >
              <Swords size={18} aria-hidden="true" /> Iniciar Partida Vs. IA
            </button>
          </div>
        )}

        {/* TAB 3: MODO PERSONALIZADO */}
        {playTab === 'custom' && (
          <div className="lobby-card" style={{ gap: '0.95rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
              <h2 style={{ fontSize: '1.08rem', color: 'var(--gold-bright)', margin: 0 }}>
                Configurar Partida Personalizada (Vs. IA o Multijugador)
              </h2>
              <span className="badge-chip gold">Reglas a tu estilo</span>
            </div>

            {/* 1. Extended 10v10 + Dual Attack/Defense + Cards per combat (5-10) */}
            <div className="lobby-columns">
              <div className="skill-detail-box" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <label className="custom-toggle-row">
                  <input
                    type="checkbox"
                    checked={customSettings.extended10v10}
                    onChange={(e) =>
                      onChangeCustomSettings({
                        ...customSettings,
                        isCustom: true,
                        extended10v10: e.target.checked,
                      })
                    }
                  />
                  <span>
                    <strong style={{ display: 'block', color: 'var(--gold-bright)' }}>
                      Modo Extendido (10 vs. 10 Campeones)
                    </strong>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-sand)' }}>
                      Cada jugador combate con un equipo completo de 10 campeones en lugar de 5.
                    </span>
                  </span>
                </label>

                <label className="custom-toggle-row">
                  <input
                    type="checkbox"
                    checked={customSettings.dualAttackDefense}
                    onChange={(e) =>
                      onChangeCustomSettings({
                        ...customSettings,
                        isCustom: true,
                        dualAttackDefense: e.target.checked,
                      })
                    }
                  />
                  <span>
                    <strong style={{ display: 'block', color: 'var(--gold-bright)' }}>
                      Modo Ataque y Defensa Simultáneos
                    </strong>
                    <span style={{ fontSize: '0.78rem', color: 'var(--text-sand)' }}>
                      Permite activar Ataque y Defensa a la vez en el mismo combate. Se suman ambos montos y gana la suma más alta.
                    </span>
                  </span>
                </label>
              </div>

              <div className="skill-detail-box" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div>
                  <label htmlFor="range-cards-combat" className="field-label" style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>Cartas al Inicio del Combate</span>
                    <strong style={{ color: 'var(--gold-bright)', fontSize: '0.95rem' }}>
                      {customSettings.cardsPerCombat} cartas
                    </strong>
                  </label>
                  <input
                    id="range-cards-combat"
                    type="range"
                    min={5}
                    max={10}
                    step={1}
                    value={customSettings.cardsPerCombat}
                    style={{ width: '100%', marginTop: '0.45rem' }}
                    onChange={(e) =>
                      onChangeCustomSettings({
                        ...customSettings,
                        isCustom: true,
                        cardsPerCombat: Number(e.target.value),
                      })
                    }
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-ash)' }}>
                    <span>5 (Normal)</span>
                    <span>6</span>
                    <span>7</span>
                    <span>8</span>
                    <span>9</span>
                    <span>10 cartas</span>
                  </div>
                </div>

                <div style={{ borderTop: '1px solid hsl(32 18% 22%)', paddingTop: '0.65rem', marginTop: '0.2rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
                    <span className="field-label" style={{ margin: 0 }}>Temporizador por Turno</span>
                    <strong style={{ color: 'var(--gold-bright)', fontSize: '0.9rem' }}>
                      {(customSettings.turnTimerSeconds ?? 60) === 0
                        ? 'Tiempo libre'
                        : `${customSettings.turnTimerSeconds ?? 60} segundos`}
                    </strong>
                  </div>
                  <label className="custom-toggle-row" style={{ marginTop: '0.45rem' }}>
                    <input
                      id="chk-free-time"
                      type="checkbox"
                      checked={(customSettings.turnTimerSeconds ?? 60) === 0}
                      onChange={(e) =>
                        onChangeCustomSettings({
                          ...customSettings,
                          isCustom: true,
                          turnTimerSeconds: e.target.checked ? 0 : 60,
                        })
                      }
                    />
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-sand)' }}>
                      <strong style={{ color: 'var(--text-ivory)' }}>Tiempo libre</strong> (sin límite por turno)
                    </span>
                  </label>
                  {(customSettings.turnTimerSeconds ?? 60) > 0 && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', marginTop: '0.45rem', flexWrap: 'wrap' }}>
                      <input
                        id="input-turn-timer"
                        type="number"
                        min={10}
                        max={600}
                        step={5}
                        className="text-input"
                        style={{ inlineSize: '5.5rem', padding: '0.32rem 0.5rem', fontSize: '0.86rem' }}
                        value={customSettings.turnTimerSeconds ?? 60}
                        onChange={(e) => {
                          const raw = Number(e.target.value);
                          onChangeCustomSettings({
                            ...customSettings,
                            isCustom: true,
                            turnTimerSeconds: Number.isFinite(raw) && raw > 0 ? raw : 10,
                          });
                        }}
                        onBlur={(e) => {
                          const v = Math.max(10, Math.min(600, Number(e.target.value) || 60));
                          onChangeCustomSettings({ ...customSettings, isCustom: true, turnTimerSeconds: v });
                        }}
                      />
                      <span style={{ fontSize: '0.78rem', color: 'var(--text-sand)' }}>seg</span>
                      {[30, 60, 90, 120].map((sec) => (
                        <button
                          key={sec}
                          type="button"
                          className={`picker-chip ${(customSettings.turnTimerSeconds ?? 60) === sec ? 'selected' : ''}`}
                          onClick={() =>
                            onChangeCustomSettings({ ...customSettings, isCustom: true, turnTimerSeconds: sec })
                          }
                        >
                          {sec}s
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                {/* Abilities configuration */}
                <div>
                  <label htmlFor="select-ability-mode" className="field-label">
                    Cartas de Habilidad en el Mazo
                  </label>
                  <select
                    id="select-ability-mode"
                    className="text-input"
                    style={{ width: '100%', marginTop: '0.3rem' }}
                    value={customSettings.abilityMode}
                    onChange={(e) =>
                      onChangeCustomSettings({
                        ...customSettings,
                        isCustom: true,
                        abilityMode: e.target.value as MatchSettings['abilityMode'],
                      })
                    }
                  >
                    <option value="all">Todas las habilidades de las expansiones elegidas</option>
                    <option value="none">Sin cartas de Habilidad (solo habilidades de los Campeones)</option>
                    <option value="count">Cantidad personalizada de Habilidades al azar</option>
                    <option value="custom">Elegir manualmente qué cartas de Habilidad incluir</option>
                  </select>
                </div>

                {customSettings.abilityMode === 'count' && (
                  <div>
                    <label htmlFor="range-ability-count" style={{ fontSize: '0.8rem', display: 'flex', justifyContent: 'space-between' }}>
                      <span>Cantidad de cartas de Habilidad:</span>
                      <strong style={{ color: 'var(--gold-bright)' }}>{customSettings.abilityCount}</strong>
                    </label>
                    <input
                      id="range-ability-count"
                      type="range"
                      min={1}
                      max={80}
                      value={customSettings.abilityCount}
                      style={{ width: '100%' }}
                      onChange={(e) =>
                        onChangeCustomSettings({
                          ...customSettings,
                          isCustom: true,
                          abilityCount: Number(e.target.value),
                        })
                      }
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Manual Ability Card Picker when abilityMode === 'custom' */}
            {customSettings.abilityMode === 'custom' && (
              <div className="skill-detail-box" style={{ marginBottom: 0 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                  <strong style={{ color: 'var(--gold-bright)', fontSize: '0.88rem' }}>
                    Cartas de Habilidad Seleccionadas: {customSettings.customAbilityIds.length} / 80
                  </strong>
                  <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
                    <input
                      type="search"
                      className="text-input"
                      style={{ padding: '0.25rem 0.55rem', fontSize: '0.78rem' }}
                      placeholder="Filtrar habilidad..."
                      value={abilitySearch}
                      onChange={(e) => setAbilitySearch(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() =>
                        onChangeCustomSettings({
                          ...customSettings,
                          isCustom: true,
                          abilityMode: 'custom',
                          customAbilityIds: ABILITIES_CATALOG.map((a) => a.id),
                        })
                      }
                    >
                      Todas
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() =>
                        onChangeCustomSettings({
                          ...customSettings,
                          isCustom: true,
                          abilityMode: 'custom',
                          customAbilityIds: [],
                        })
                      }
                    >
                      Limpiar
                    </button>
                  </div>
                </div>
                <div className="custom-picker-scroll">
                  {filteredCustomAbilities.map((ab) => {
                    const active = customSettings.customAbilityIds.includes(ab.id);
                    return (
                      <button
                        key={ab.id}
                        type="button"
                        className={`picker-chip ${active ? 'selected' : ''}`}
                        onClick={() => toggleCustomAbility(ab.id)}
                        title={ab.text}
                      >
                        {active ? '✓ ' : '+ '}
                        {ab.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Champion Pool Mode: By Expansions OR Custom >= 20 Champions */}
            <div className="skill-detail-box" style={{ marginBottom: 0 }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem', marginBottom: '0.6rem' }}>
                <label className="custom-toggle-row" style={{ margin: 0 }}>
                  <input
                    type="checkbox"
                    checked={useCustomChampPool}
                    onChange={(e) => {
                      const next = e.target.checked;
                      setUseCustomChampPool(next);
                      if (!next) {
                        onChangeCustomSettings({ ...customSettings, isCustom: true, customChampionIds: [] });
                      } else if (customSettings.customChampionIds.length === 0) {
                        pickRandomChampions(20);
                      }
                    }}
                  />
                  <span>
                    <strong style={{ color: 'var(--gold-bright)' }}>
                      Seleccionar Campeones Personalizados (mínimo 20 de todas las expansiones)
                    </strong>
                  </span>
                </label>

                {useCustomChampPool && (
                  <span className={`badge-chip ${customChampValid ? 'online' : ''}`}>
                    Elegidos: {customSettings.customChampionIds.length} / mín. 20
                  </span>
                )}
              </div>

              {!useCustomChampPool ? (
                renderExpansionSelector()
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem' }}>
                    <input
                      type="search"
                      className="text-input"
                      style={{ flex: '1 1 11rem', padding: '0.3rem 0.6rem', fontSize: '0.8rem' }}
                      placeholder="Buscar campeón entre los 80 disponibles..."
                      value={champSearch}
                      onChange={(e) => setChampSearch(e.target.value)}
                    />
                    <button type="button" className="btn btn-sm" onClick={() => pickRandomChampions(20)}>
                      Azar 20
                    </button>
                    <button type="button" className="btn btn-sm" onClick={() => pickRandomChampions(40)}>
                      Azar 40
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={() =>
                        onChangeCustomSettings({
                          ...customSettings,
                          isCustom: true,
                          customChampionIds: CHAMPIONS_CATALOG.map((c) => c.id),
                        })
                      }
                    >
                      Todos (80)
                    </button>
                    <button
                      type="button"
                      className="btn btn-sm btn-ghost"
                      onClick={() =>
                        onChangeCustomSettings({
                          ...customSettings,
                          isCustom: true,
                          customChampionIds: [],
                        })
                      }
                    >
                      Limpiar
                    </button>
                  </div>

                  <div className="custom-picker-scroll">
                    {filteredCustomChamps.map((ch) => {
                      const active = customSettings.customChampionIds.includes(ch.id);
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          className={`picker-chip ${active ? 'selected' : ''}`}
                          onClick={() => toggleCustomChampion(ch.id)}
                        >
                          {active ? '✓ ' : ''}
                          {ch.name} ({ch.baseAttack}🔥/{ch.baseDefense}🍃)
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {!customChampValid && (
              <div style={{ color: 'hsl(8 85% 74%)', fontSize: '0.84rem', fontWeight: 600 }}>
                Selecciona al menos 20 campeones personalizados para iniciar el duelo (faltan{' '}
                {20 - customSettings.customChampionIds.length}).
              </div>
            )}

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
              <button
                id="btn-start-custom-ai"
                type="button"
                className="btn btn-gold"
                disabled={!customChampValid}
                onClick={() => onStartAiPractice(true)}
              >
                <Bot size={17} aria-hidden="true" /> Jugar Personalizado Vs. IA
              </button>
              <button
                id="btn-start-custom-multi"
                type="button"
                className="btn"
                style={{ borderColor: 'var(--gold-primary)', color: 'var(--gold-bright)' }}
                disabled={!customChampValid}
                onClick={() => onCreateMultiplayerRoom(true)}
              >
                <Users size={17} aria-hidden="true" /> Crear Sala Multijugador Personalizada
              </button>
            </div>
          </div>
        )}

        {/* TAB 4: MODO TESTER (1 Combate Normal vs Bot, Campeón y Mano Manual) */}
        {playTab === 'tester' && (
          <div className="lobby-card" style={{ gap: '0.9rem' }}>
            <div>
              <h2 style={{ fontSize: '1.08rem', color: 'var(--gold-bright)', margin: 0 }}>
                🧪 Modo Tester — Simulador de 1 Combate Normal vs. Bot
              </h2>
              <p style={{ margin: '0.25rem 0 0', fontSize: '0.84rem', color: 'var(--text-sand)' }}>
                Elige manualmente el Campeón y las cartas o Cores exactos con los que quieres iniciar para probar combos y mecánicas en un único combate con reglas normales.
              </p>
            </div>

            <div className="lobby-columns">
              {/* Left: Champion Selection */}
              <div className="skill-detail-box" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <strong style={{ color: 'var(--gold-bright)' }}>1. Elige tu Campeón</strong>
                <input
                  type="search"
                  className="text-input"
                  style={{ padding: '0.32rem 0.6rem', fontSize: '0.82rem' }}
                  placeholder="Filtrar campeón por nombre..."
                  value={testerChampQuery}
                  onChange={(e) => setTesterChampQuery(e.target.value)}
                />
                <select
                  id="select-tester-champion"
                  className="text-input"
                  value={testerChampId}
                  onChange={(e) => setTesterChampId(e.target.value)}
                  aria-label="Seleccionar tu campeón para Tester"
                >
                  {filteredTesterChamps.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} — {c.baseAttack}🔥 / {c.baseDefense}🍃 ({c.expansionId.toUpperCase()})
                    </option>
                  ))}
                </select>

                {selectedTesterChamp && (
                  <div style={{ display: 'flex', gap: '0.7rem', alignItems: 'center' }}>
                    <div
                      className="card-frame interactive"
                      style={{ inlineSize: '5.5rem', flex: '0 0 auto' }}
                      onClick={() => onInspect({ kind: 'campeon', card: selectedTesterChamp })}
                    >
                      <img src={selectedTesterChamp.image} alt={selectedTesterChamp.name} />
                    </div>
                    <div style={{ fontSize: '0.77rem', color: 'var(--text-sand)', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
                      <strong style={{ color: 'var(--text-ivory)', fontSize: '0.9rem' }}>
                        {selectedTesterChamp.name} ({selectedTesterChamp.baseAttack}🔥 / {selectedTesterChamp.baseDefense}🍃)
                      </strong>
                      {selectedTesterChamp.skills.map((sk) => (
                        <div key={sk.tier} style={{ display: 'flex', alignItems: 'center', gap: 4, flexWrap: 'wrap' }}>
                          {sk.cores.map((co, idx) => (
                            <CoreBadge key={idx} type={co} />
                          ))}
                          <span>{sk.text.slice(0, 62)}{sk.text.length > 62 ? '…' : ''}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div style={{ marginTop: '0.25rem' }}>
                  <label htmlFor="select-tester-bot" className="field-label">
                    Campeón del Bot Rival
                  </label>
                  <select
                    id="select-tester-bot"
                    className="text-input"
                    style={{ width: '100%', marginTop: '0.25rem' }}
                    value={testerBotChampId}
                    onChange={(e) => setTesterBotChampId(e.target.value)}
                  >
                    <option value="random">🎲 Campeón al azar</option>
                    {CHAMPIONS_CATALOG.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name} ({c.baseAttack}🔥 / {c.baseDefense}🍃)
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Right: Manual Hand Builder */}
              <div className="skill-detail-box" style={{ marginBottom: 0, display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.4rem' }}>
                  <strong style={{ color: 'var(--gold-bright)' }}>
                    2. Arma tu Mano ({testerHand.length} cartas)
                  </strong>
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={() => setTesterHand([])}
                  >
                    <Trash2 size={13} aria-hidden="true" /> Vaciar
                  </button>
                </div>

                <div style={{ fontSize: '0.78rem', color: 'var(--text-sand)' }}>Agregar Cores a tu mano:</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.38rem' }}>
                  {ALL_CORES.map((cType) => (
                    <button
                      key={cType}
                      type="button"
                      className="btn btn-sm"
                      onClick={() => setTesterHand((prev) => [...prev, { kind: 'core', coreType: cType }])}
                    >
                      <Plus size={12} aria-hidden="true" /> <CoreBadge type={cType} /> {CORE_COLOR_NAMES[cType].split(' ')[0]}
                    </button>
                  ))}
                </div>

                <div style={{ fontSize: '0.78rem', color: 'var(--text-sand)', marginTop: '0.15rem' }}>
                  Agregar Carta de Habilidad a tu mano:
                </div>
                <div style={{ display: 'flex', gap: '0.4rem' }}>
                  <select
                    className="text-input"
                    style={{ flex: 1, fontSize: '0.8rem', minInlineSize: 0 }}
                    value={testerAbilityId}
                    onChange={(e) => setTesterAbilityId(e.target.value)}
                    aria-label="Elegir habilidad para agregar a la mano Tester"
                  >
                    {ABILITIES_CATALOG.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.name} ({a.cores.join('+') || 'Sin core'})
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className="btn btn-sm btn-gold"
                    onClick={() =>
                      setTesterHand((prev) => [...prev, { kind: 'habilidad', abilityId: testerAbilityId }])
                    }
                  >
                    <Sparkles size={13} aria-hidden="true" /> Agregar
                  </button>
                </div>

                {/* Current Tester Hand Chips */}
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '0.38rem',
                    padding: '0.5rem',
                    borderRadius: 'var(--radius-sm)',
                    background: 'hsl(28 14% 7%)',
                    minBlockSize: '3.2rem',
                    alignItems: 'center',
                  }}
                >
                  {testerHand.length === 0 && (
                    <span style={{ fontSize: '0.76rem', color: 'var(--text-ash)' }}>
                      Mano vacía (se repartirán 5 cartas al azar si no agregas ninguna)
                    </span>
                  )}
                  {testerHand.map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      className="picker-chip selected"
                      onClick={() => setTesterHand((prev) => prev.filter((_, i) => i !== idx))}
                      title="Quitar de la mano"
                    >
                      {item.kind === 'core' ? (
                        <>
                          <CoreBadge type={item.coreType} /> {CORE_COLOR_NAMES[item.coreType].split(' ')[0]} ✕
                        </>
                      ) : (
                        <>✨ {ABILITIES_BY_ID[item.abilityId]?.name || item.abilityId} ✕</>
                      )}
                    </button>
                  ))}
                </div>

                <label className="custom-toggle-row" style={{ fontSize: '0.8rem' }}>
                  <input
                    type="checkbox"
                    checked={testerFillFive}
                    onChange={(e) => setTesterFillFive(e.target.checked)}
                  />
                  <span>Rellenar con cartas al azar si elegí menos de 5 cartas</span>
                </label>
              </div>
            </div>

            <button
              id="btn-start-tester"
              type="button"
              className="btn btn-gold"
              style={{ alignSelf: 'flex-start', padding: '0.75rem 1.4rem' }}
              onClick={() =>
                onStartTesterCombat({
                  myChampionId: selectedTesterChamp.id,
                  botChampionId: testerBotChampId,
                  handItems: testerHand,
                  fillRandomToFive: testerFillFive,
                })
              }
            >
              <FlaskConical size={18} aria-hidden="true" /> Simular 1 Combate Normal vs. Bot
            </button>
          </div>
        )}
      </section>
    </main>
  );
};
