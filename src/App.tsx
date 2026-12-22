import { useCallback, useEffect, useRef, useState } from 'react';
import { BookOpen, Bug, LayoutGrid, LogOut, ScrollText, Wifi, WifiOff } from 'lucide-react';
import { assetUrl } from './assetUrl';
import { IntroSplash } from './components/IntroSplash';
import { ChangelogModal } from './components/ChangelogModal';
import { BugReportModal } from './components/BugReportModal';
import { LobbyScreen } from './components/LobbyScreen';
import { DraftFormationScreen } from './components/DraftFormationScreen';
import { BattleArenaScreen } from './components/BattleArenaScreen';
import {
  CardInspectModal,
  CatalogGalleryModal,
  RulesGuideModal,
  type InspectTarget,
} from './components/CardInspectModal';
import { CURRENT_VERSION } from './data/changelog';
import {
  applyPlayerAction,
  computeAiNextAction,
  createDefaultMatchSettings,
  createInitialMatchState,
} from './engine/gameEngine';
import {
  MultiplayerRoom,
  generateRoomCode,
  normalizeRoomCode,
  type ConnectionStatus,
  type NetEnvelope,
} from './net/multiplayer';
import type { ExpansionId, MatchSettings, MatchState, PlayerAction, TesterSetupConfig } from './types/game';

type SessionRole = 'none' | 'host' | 'guest' | 'ai' | 'tester';
const ALL_EXPANSIONS: ExpansionId[] = ['exp1', 'exp2', 'exp3', 'exp4'];
const SESSION_KEY = 'hypercore_session_v2';

interface SavedSession {
  role: SessionRole;
  roomCode: string;
  state: MatchState | null;
}

function loadSavedSession(): SavedSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as SavedSession) : null;
  } catch {
    return null;
  }
}

function setRoomInUrl(code: string | null) {
  const url = new URL(window.location.href);
  if (code) url.searchParams.set('room', code);
  else url.searchParams.delete('room');
  window.history.replaceState(null, '', url.toString());
}

export default function App() {
  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [changelogOpen, setChangelogOpen] = useState<boolean>(false);

  const [playerName, setPlayerName] = useState<string>(
    () => localStorage.getItem('hypercore_player_name') || ''
  );
  const [selectedExpansions, setSelectedExpansions] = useState<ExpansionId[]>(() => {
    try {
      const raw = localStorage.getItem('hypercore_expansions');
      const parsed = raw ? (JSON.parse(raw) as ExpansionId[]) : null;
      return parsed && parsed.length ? parsed : [...ALL_EXPANSIONS];
    } catch {
      return [...ALL_EXPANSIONS];
    }
  });
  const [customSettings, setCustomSettings] = useState<MatchSettings>(() => ({
    ...createDefaultMatchSettings(),
    isCustom: true,
  }));

  const [role, setRole] = useState<SessionRole>('none');
  const [roomCode, setRoomCode] = useState('');
  const [match, setMatch] = useState<MatchState | null>(null);
  const [connStatus, setConnStatus] = useState<ConnectionStatus | null>(null);
  const [inspect, setInspect] = useState<InspectTarget | null>(null);
  const [galleryOpen, setGalleryOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [bugReportOpen, setBugReportOpen] = useState(false);
  const [emojiToast, setEmojiToast] = useState<string | null>(null);

  const roomRef = useRef<MultiplayerRoom<MatchState, PlayerAction> | null>(null);
  const matchRef = useRef<MatchState | null>(null);
  const roleRef = useRef<SessionRole>('none');
  const nameRef = useRef(playerName);
  matchRef.current = match;
  roleRef.current = role;
  nameRef.current = playerName;

  const myIndex: 0 | 1 = role === 'guest' ? 1 : 0;

  // ---------- persistence ----------
  useEffect(() => {
    localStorage.setItem('hypercore_player_name', playerName);
  }, [playerName]);
  useEffect(() => {
    localStorage.setItem('hypercore_expansions', JSON.stringify(selectedExpansions));
  }, [selectedExpansions]);
  useEffect(() => {
    if (role === 'none') {
      sessionStorage.removeItem(SESSION_KEY);
      return;
    }
    const saved: SavedSession = { role, roomCode, state: role === 'guest' ? null : match };
    try {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(saved));
    } catch {
      /* quota – ignore */
    }
  }, [role, roomCode, match]);

  const showEmoji = useCallback((emoji: string) => {
    setEmojiToast(emoji);
    window.setTimeout(() => setEmojiToast((cur) => (cur === emoji ? null : cur)), 2600);
  }, []);

  // ---------- networking ----------
  const destroyRoom = useCallback(() => {
    roomRef.current?.destroy();
    roomRef.current = null;
    setConnStatus(null);
  }, []);

  const handleNetMessage = useCallback(
    (env: NetEnvelope<any>) => {
      const r = roleRef.current;
      const room = roomRef.current;
      if (!room) return;
      if (env.type === 'CHAT_EMOJI' && env.payload?.emoji) {
        showEmoji(env.payload.emoji);
        return;
      }
      if (r === 'host') {
        if (env.role !== 'guest') return;
        if (env.type === 'HELLO' || env.type === 'SYNC_REQUEST') {
          if (matchRef.current) room.sendState(matchRef.current);
        } else if (env.type === 'PLAYER_ACTION' && matchRef.current) {
          const next = applyPlayerAction(matchRef.current, 1, env.payload as PlayerAction);
          matchRef.current = next;
          setMatch(next);
          room.sendState(next);
        }
      } else if (r === 'guest') {
        if (env.role !== 'host') return;
        if (env.type === 'STATE_UPDATE' && env.payload) {
          const incoming = env.payload as MatchState;
          const cur = matchRef.current;
          if (!cur || incoming.stateVersion >= cur.stateVersion || incoming.phase === 'LOBBY') {
            matchRef.current = incoming;
            setMatch(incoming);
            const myName = nameRef.current.trim() || 'Jugador 2';
            if (incoming.phase === 'LOBBY' && incoming.players[1].name !== myName) {
              room.sendAction({ type: 'SET_PLAYER_NAME', name: myName });
            }
          }
        }
      }
    },
    [showEmoji]
  );

  const openRoom = useCallback(
    (code: string, netRole: 'host' | 'guest') => {
      destroyRoom();
      const room = new MultiplayerRoom<MatchState, PlayerAction>({
        roomCode: code,
        role: netRole,
        onMessage: handleNetMessage,
        onStatus: setConnStatus,
      });
      roomRef.current = room;
      room.start();
    },
    [destroyRoom, handleNetMessage]
  );

  const createRoom = useCallback(
    (useCustom: boolean) => {
      const code = generateRoomCode();
      const settingsToUse = useCustom
        ? { ...customSettings, isCustom: true }
        : createDefaultMatchSettings();
      const initial = createInitialMatchState({
        roomCode: code,
        mode: 'multiplayer',
        hostName: playerName.trim() || 'Jugador 1',
        expansions: selectedExpansions,
        settings: settingsToUse,
      });
      matchRef.current = initial;
      roleRef.current = 'host';
      setMatch(initial);
      setRole('host');
      setRoomCode(code);
      setRoomInUrl(code);
      openRoom(code, 'host');
    },
    [customSettings, openRoom, playerName, selectedExpansions]
  );

  const joinRoom = useCallback(
    (raw: string) => {
      const code = normalizeRoomCode(raw);
      if (code.length < 4) return;
      matchRef.current = null;
      roleRef.current = 'guest';
      setMatch(null);
      setRole('guest');
      setRoomCode(code);
      setRoomInUrl(code);
      openRoom(code, 'guest');
    },
    [openRoom]
  );

  const leaveRoom = useCallback(() => {
    destroyRoom();
    matchRef.current = null;
    roleRef.current = 'none';
    setMatch(null);
    setRole('none');
    setRoomCode('');
    setRoomInUrl(null);
  }, [destroyRoom]);

  const startAiPractice = useCallback(
    (useCustom: boolean) => {
      destroyRoom();
      const settingsToUse = useCustom
        ? { ...customSettings, isCustom: true }
        : createDefaultMatchSettings();
      let st = createInitialMatchState({
        roomCode: 'IA',
        mode: 'ai',
        hostName: playerName.trim() || 'Jugador 1',
        expansions: selectedExpansions,
        settings: settingsToUse,
      });
      st = applyPlayerAction(st, 0, { type: 'START_MATCH' });
      matchRef.current = st;
      roleRef.current = 'ai';
      setMatch(st);
      setRole('ai');
      setRoomCode('');
      setRoomInUrl(null);
    },
    [customSettings, destroyRoom, playerName, selectedExpansions]
  );

  const startTesterCombat = useCallback(
    (config: TesterSetupConfig) => {
      destroyRoom();
      let st = createInitialMatchState({
        roomCode: 'TEST',
        mode: 'tester',
        hostName: playerName.trim() || 'Tester',
        expansions: ALL_EXPANSIONS,
      });
      st = applyPlayerAction(st, 0, { type: 'START_TESTER_COMBAT', config });
      matchRef.current = st;
      roleRef.current = 'tester';
      setMatch(st);
      setRole('tester');
      setRoomCode('');
      setRoomInUrl(null);
    },
    [destroyRoom, playerName]
  );

  // ---------- dispatch ----------
  const dispatch = useCallback((action: PlayerAction) => {
    const r = roleRef.current;
    const cur = matchRef.current;
    if (r === 'guest') {
      roomRef.current?.sendAction(action);
      return;
    }
    if (!cur) return;
    const next = applyPlayerAction(cur, 0, action);
    matchRef.current = next;
    setMatch(next);
    if (r === 'host') roomRef.current?.sendState(next);
  }, []);

  // Host keeps own name / expansions in sync while in lobby
  useEffect(() => {
    if (role !== 'host' || !match || match.phase !== 'LOBBY') return;
    const name = playerName.trim() || 'Jugador 1';
    if (match.players[0].name !== name) dispatch({ type: 'SET_PLAYER_NAME', name });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, playerName, match?.phase]);

  useEffect(() => {
    if (role !== 'host' || !match || match.phase !== 'LOBBY') return;
    const same =
      match.selectedExpansions.length === selectedExpansions.length &&
      selectedExpansions.every((e) => match.selectedExpansions.includes(e));
    if (!same) dispatch({ type: 'SET_EXPANSIONS', expansions: selectedExpansions });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [role, selectedExpansions, match?.phase]);

  useEffect(() => {
    if (role === 'guest' && match) setSelectedExpansions(match.selectedExpansions);
  }, [role, match?.selectedExpansions]); // eslint-disable-line react-hooks/exhaustive-deps

  // ---------- AI & Tester Bot loop ----------
  useEffect(() => {
    if ((role !== 'ai' && role !== 'tester') || !match) return;
    const aiAction = computeAiNextAction(match);
    if (!aiAction) return;
    const t = window.setTimeout(() => {
      const cur = matchRef.current;
      if (!cur || cur.stateVersion !== match.stateVersion) return;
      const next = applyPlayerAction(cur, 1, aiAction);
      matchRef.current = next;
      setMatch(next);
    }, 680);
    return () => window.clearTimeout(t);
  }, [role, match]);

  // ---------- boot: restore session or auto-join via ?room= ----------
  const bootedRef = useRef(false);
  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    const urlRoom = new URLSearchParams(window.location.search).get('room');
    const saved = loadSavedSession();
    if (saved && saved.role === 'host' && saved.state && (!urlRoom || normalizeRoomCode(urlRoom) === saved.roomCode)) {
      matchRef.current = saved.state;
      roleRef.current = 'host';
      setMatch(saved.state);
      setRole('host');
      setRoomCode(saved.roomCode);
      openRoom(saved.roomCode, 'host');
      return;
    }
    if (saved && (saved.role === 'ai' || saved.role === 'tester') && saved.state && !urlRoom) {
      matchRef.current = saved.state;
      roleRef.current = saved.role;
      setMatch(saved.state);
      setRole(saved.role);
      return;
    }
    if (urlRoom) joinRoom(urlRoom);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => () => roomRef.current?.destroy(), []);

  // ---------- render ----------
  const phase = match?.phase ?? 'LOBBY';
  const inLobby = role === 'none' || phase === 'LOBBY' || !match;
  const opponentIdx: 0 | 1 = myIndex === 0 ? 1 : 0;
  const opponentName =
    match && (role === 'ai' || role === 'tester' || connStatus?.peerConnected)
      ? match.players[opponentIdx].name
      : '';

  const online = !!connStatus?.peerConnected;

  return (
    <div className="app-shell">
      {showIntro && (
        <IntroSplash
          onFinish={() => {
            setShowIntro(false);
            setChangelogOpen(true);
          }}
        />
      )}

      <header className="top-hud stone-plate">
        <div className="brand-mark">
          <img src={assetUrl('/logo.png')} alt="HYPERCORE" className="brand-logo" />
          <span className="badge-chip" style={{ fontSize: '0.7rem', padding: '0.12rem 0.45rem' }}>
            {CURRENT_VERSION}
          </span>
        </div>
        <div className="status-cluster">
          {role === 'ai' && (
            <span className="badge-chip gold">
              {match?.settings?.isCustom ? '⚙️ Personalizado Vs. IA' : 'Vs. IA'}
            </span>
          )}
          {role === 'tester' && <span className="badge-chip gold">🧪 Modo Tester (1 Combate)</span>}
          {(role === 'host' || role === 'guest') && (
            <>
              <span className="badge-chip gold" title="Código de sala">
                Sala {roomCode}
              </span>
              <span
                className={`badge-chip ${online ? 'online' : ''}`}
                role="status"
                aria-live="polite"
              >
                {online ? <Wifi size={14} aria-hidden /> : <WifiOff size={14} aria-hidden />}
                {online
                  ? `Rival conectado${connStatus?.latencyMs != null ? ` · ${connStatus.latencyMs} ms` : ''}`
                  : role === 'guest' && !match
                    ? 'Buscando sala…'
                    : 'Esperando rival…'}
              </span>
            </>
          )}
          <button
            id="btn-open-bug-report"
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setBugReportOpen(true)}
            title="Reportar un error a saiateam99@gmail.com"
          >
            <Bug size={15} aria-hidden /> Reportar
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setChangelogOpen(true)}>
            <ScrollText size={15} aria-hidden /> Novedades
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRulesOpen(true)}>
            <BookOpen size={15} aria-hidden /> Reglas
          </button>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setGalleryOpen(true)}>
            <LayoutGrid size={15} aria-hidden /> Cartas
          </button>
          {role !== 'none' && (
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                if (phase === 'LOBBY' || role === 'tester' || window.confirm('¿Salir del duelo actual?')) leaveRoom();
              }}
            >
              <LogOut size={15} aria-hidden /> Salir
            </button>
          )}
        </div>
      </header>

      {inLobby && (
        <LobbyScreen
          playerName={playerName}
          onChangePlayerName={setPlayerName}
          selectedExpansions={selectedExpansions}
          onToggleExpansion={(id) => {
            if (role === 'guest') return;
            setSelectedExpansions((cur) =>
              cur.includes(id) ? (cur.length > 1 ? cur.filter((e) => e !== id) : cur) : [...cur, id]
            );
          }}
          onSelectAllExpansions={() => role !== 'guest' && setSelectedExpansions([...ALL_EXPANSIONS])}
          customSettings={customSettings}
          onChangeCustomSettings={setCustomSettings}
          activeSessionRole={role}
          roomCode={roomCode}
          connStatus={connStatus}
          opponentName={opponentName}
          activeMatchSettings={match?.settings}
          onCreateMultiplayerRoom={createRoom}
          onJoinMultiplayerRoom={joinRoom}
          onStartMultiplayerMatch={() => dispatch({ type: 'START_MATCH' })}
          onStartAiPractice={startAiPractice}
          onStartTesterCombat={startTesterCombat}
          onLeaveRoom={leaveRoom}
          onOpenGallery={() => setGalleryOpen(true)}
          onOpenRules={() => setRulesOpen(true)}
          onOpenChangelog={() => setChangelogOpen(true)}
          onInspect={setInspect}
        />
      )}

      {!inLobby && match && phase === 'DRAFT_FORMATION' && (
        <DraftFormationScreen
          me={match.players[myIndex]}
          opponent={match.players[opponentIdx]}
          extended10v10={Boolean(match.settings?.extended10v10)}
          onSubmitFormation={(frontIds, backIds) => dispatch({ type: 'SUBMIT_FORMATION', frontIds, backIds })}
          onInspect={setInspect}
        />
      )}

      {!inLobby && match && phase !== 'DRAFT_FORMATION' && (
        <BattleArenaScreen
          state={match}
          myIndex={myIndex}
          onAction={dispatch}
          onInspect={setInspect}
          onExitToLobby={leaveRoom}
          onSendEmoji={(emoji) => {
            if (role === 'host' || role === 'guest') {
              roomRef.current?.sendEmoji(emoji);
            }
            showEmoji(`Tú: ${emoji}`);
          }}
        />
      )}

      {emojiToast && (
        <div className="emoji-toast" role="status" aria-live="polite">
          {emojiToast}
        </div>
      )}

      <ChangelogModal open={changelogOpen} onClose={() => setChangelogOpen(false)} />
      <BugReportModal
        open={bugReportOpen}
        onClose={() => setBugReportOpen(false)}
        contextSummary={`Modo: ${role} · Fase: ${phase} · Ronda: ${match?.roundNumber ?? '-'} · Pantalla: ${typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : '-'}`}
      />
      <CardInspectModal target={inspect} onClose={() => setInspect(null)} />
      <CatalogGalleryModal open={galleryOpen} onClose={() => setGalleryOpen(false)} onInspect={setInspect} />
      <RulesGuideModal open={rulesOpen} onClose={() => setRulesOpen(false)} />
    </div>
  );
}
