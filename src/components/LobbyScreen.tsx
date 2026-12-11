import { assetUrl } from '../assetUrl';
import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { BookOpen, Check, Copy, Layers, Play, Smartphone, Sparkles, Users } from 'lucide-react';
import { EXPANSIONS_META } from '../data/catalog';
import type { ConnectionStatus } from '../net/multiplayer';
import { normalizeRoomCode } from '../net/multiplayer';
import type { ExpansionId } from '../types/game';

interface LobbyScreenProps {
  playerName: string;
  onChangePlayerName: (name: string) => void;
  selectedExpansions: ExpansionId[];
  onToggleExpansion: (expId: ExpansionId) => void;
  onSelectAllExpansions: () => void;
  activeSessionRole: 'none' | 'host' | 'guest' | 'ai';
  roomCode: string;
  connStatus: ConnectionStatus | null;
  opponentName: string;
  onCreateMultiplayerRoom: () => void;
  onJoinMultiplayerRoom: (code: string) => void;
  onStartMultiplayerMatch: () => void;
  onStartAiPractice: () => void;
  onLeaveRoom: () => void;
  onOpenGallery: () => void;
  onOpenRules: () => void;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  playerName,
  onChangePlayerName,
  selectedExpansions,
  onToggleExpansion,
  onSelectAllExpansions,
  activeSessionRole,
  roomCode,
  connStatus,
  opponentName,
  onCreateMultiplayerRoom,
  onJoinMultiplayerRoom,
  onStartMultiplayerMatch,
  onStartAiPractice,
  onLeaveRoom,
  onOpenGallery,
  onOpenRules,
}) => {
  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const shareUrl =
    typeof window !== 'undefined' && roomCode
      ? `${window.location.origin}${window.location.pathname}?room=${roomCode}`
      : '';

  useEffect(() => {
    if (!shareUrl) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(shareUrl, {
      width: 240,
      margin: 1,
      color: { dark: '#14110e', light: '#ffffff' },
    })
      .then(setQrDataUrl)
      .catch(() => setQrDataUrl(''));
  }, [shareUrl]);

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  const totalChamps = selectedExpansions.length * 20;
  const totalAbilities = selectedExpansions.length * 20;

  return (
    <main className="lobby-wrap">
      <section className="stone-plate lobby-panel">
        <div className="lobby-hero">
          <img src={assetUrl('/logo.png')} alt="HYPERCORE" className="lobby-hero-logo" />
          <h1>Duelos Estratégicos de Campeones y Elementos</h1>
          <p>
            Juega en tiempo real desde navegador o teléfono conectando dos dispositivos mediante código de sala o QR, con las 4 expansiones oficiales de Saia Team.
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '0.55rem', marginTop: '0.35rem' }}>
            <button id="btn-open-rules" type="button" className="btn btn-sm" onClick={onOpenRules}>
              <BookOpen size={15} aria-hidden="true" /> Reglamento
            </button>
            <button id="btn-open-gallery" type="button" className="btn btn-sm" onClick={onOpenGallery}>
              <Layers size={15} aria-hidden="true" /> Ver las 160 Cartas
            </button>
          </div>
        </div>

        {/* Player Identity & Expansion Selector */}
        <div className="lobby-card">
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', alignItems: 'flex-end', justifyContent: 'space-between' }}>
            <label className="field-label" style={{ flex: '1 1 15rem' }}>
              Tu Nombre de Jugador
              <input
                id="input-player-name"
                type="text"
                className="text-input"
                maxLength={22}
                value={playerName}
                onChange={(e) => onChangePlayerName(e.target.value)}
                placeholder="Ej. Invocador"
              />
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className="badge-chip gold">
                {totalChamps} Campeones · 125 Cores · {totalAbilities} Habilidades
              </span>
              {activeSessionRole !== 'guest' && selectedExpansions.length < 4 && (
                <button type="button" className="btn btn-sm btn-ghost" onClick={onSelectAllExpansions}>
                  Activar las 4 Expansiones
                </button>
              )}
            </div>
          </div>

          {activeSessionRole !== 'guest' && (
            <div>
              <div style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--gold-bright)', marginBottom: '0.45rem' }}>
                Elige 1, 2, 3 o las 4 Expansiones para el Mazo:
              </div>
              <div className="expansion-grid">
                {EXPANSIONS_META.map((exp) => {
                  const isSelected = selectedExpansions.includes(exp.id);
                  return (
                    <label
                      key={exp.id}
                      className={`expansion-option ${isSelected ? 'selected' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleExpansion(exp.id)}
                      />
                      <div>
                        <div style={{ fontWeight: 700 }}>{exp.name}</div>
                        <div style={{ fontSize: '0.73rem', color: 'var(--text-ash)' }}>{exp.subtitle}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Active Waiting Room View (Host or Guest waiting in Lobby) */}
        {(activeSessionRole === 'host' || activeSessionRole === 'guest') && (
          <div className="lobby-card" style={{ borderColor: 'var(--gold-primary)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
              <h2>
                {activeSessionRole === 'host'
                  ? 'Sala Multijugador Lista — Conecta el 2.º Dispositivo'
                  : 'Conectado a la Sala Multijugador'}
              </h2>
              <button type="button" className="btn btn-ghost btn-sm" onClick={onLeaveRoom}>
                Salir de la Sala
              </button>
            </div>

            <div className="qr-room-box">
              {qrDataUrl && activeSessionRole === 'host' && (
                <img src={qrDataUrl} alt={`QR Sala ${roomCode}`} className="qr-img" />
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', alignItems: 'flex-start' }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-sand)' }}>CÓDIGO DE SALA:</div>
                <div className="room-code-display">HYP-{roomCode}</div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem' }}>
                  <button type="button" className="btn btn-sm" onClick={handleCopy}>
                    {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                    {copied ? 'Enlace Copiado' : 'Copiar Enlace para Teléfono'}
                  </button>
                </div>
                <div style={{ marginTop: '0.25rem' }}>
                  {connStatus?.peerConnected ? (
                    <span className="badge-chip online">
                      ● Rival conectado ({opponentName}) · Listo para jugar
                    </span>
                  ) : (
                    <span className="badge-chip">
                      ◌ Esperando al 2.º dispositivo (escanea el QR o ingresa {roomCode})...
                    </span>
                  )}
                </div>
              </div>
            </div>

            {activeSessionRole === 'host' ? (
              <button
                id="btn-start-multiplayer-match"
                type="button"
                className="btn btn-gold"
                style={{ fontSize: '1rem', padding: '0.8rem 1.4rem' }}
                disabled={!connStatus?.peerConnected}
                onClick={onStartMultiplayerMatch}
              >
                <Play size={18} aria-hidden="true" /> Repartir 10 Campeones e Iniciar Duelo
              </button>
            ) : (
              <div style={{ textAlign: 'center', fontSize: '0.9rem', color: 'var(--gold-bright)', fontWeight: 600 }}>
                Esperando a que el anfitrión inicie la partida ({selectedExpansions.length} expansión/es activa/s)...
              </div>
            )}
          </div>
        )}

        {/* Mode Selection Cards when not yet in a room */}
        {activeSessionRole === 'none' && (
          <div className="lobby-columns">
            <div className="lobby-card">
              <h2>
                <Users size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} aria-hidden="true" />
                Crear Sala (2 Dispositivos)
              </h2>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-sand)', flex: 1 }}>
                Genera un código y un QR para abrir la partida a la vez en tu navegador y en otro teléfono o computadora.
              </p>
              <button
                id="btn-create-room"
                type="button"
                className="btn btn-gold"
                onClick={onCreateMultiplayerRoom}
              >
                Crear Sala Multijugador
              </button>
            </div>

            <div className="lobby-card">
              <h2>
                <Smartphone size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} aria-hidden="true" />
                Unirse a una Sala
              </h2>
              <label className="field-label" style={{ flex: 1 }}>
                Código de 4 letras/números
                <input
                  id="input-join-code"
                  type="text"
                  className="text-input"
                  placeholder="Ej. K7P4"
                  maxLength={10}
                  value={joinCodeInput}
                  onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                />
              </label>
              <button
                id="btn-join-room"
                type="button"
                className="btn btn-emerald"
                disabled={normalizeRoomCode(joinCodeInput).length < 3}
                onClick={() => onJoinMultiplayerRoom(joinCodeInput)}
              >
                Conectar al Duelo
              </button>
            </div>

            <div className="lobby-card">
              <h2>
                <Sparkles size={18} style={{ verticalAlign: 'text-bottom', marginRight: 6 }} aria-hidden="true" />
                Duelo Rápido vs. IA
              </h2>
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--text-sand)', flex: 1 }}>
                Prueba estrategias, combinaciones y las 4 expansiones inmediatamente en un duelo individual contra el Guardián IA.
              </p>
              <button
                id="btn-start-ai"
                type="button"
                className="btn"
                onClick={onStartAiPractice}
              >
                Jugar vs. Guardián IA
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
};
