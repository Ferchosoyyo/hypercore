import mqtt, { type MqttClient } from 'mqtt';
import Peer, { type DataConnection } from 'peerjs';

export type NetRole = 'host' | 'guest';

export interface NetEnvelope<TPayload = unknown> {
  msgId: string;
  roomCode: string;
  senderId: string;
  role: NetRole;
  type: 'HELLO' | 'WELCOME' | 'STATE_UPDATE' | 'PLAYER_ACTION' | 'SYNC_REQUEST' | 'PING' | 'CHAT_EMOJI';
  seq: number;
  payload: TPayload;
  ts: number;
}

export interface ConnectionStatus {
  connected: boolean;
  peerConnected: boolean;
  transport: 'none' | 'local' | 'mqtt' | 'webrtc' | 'hybrid';
  roomCode: string;
  role: NetRole;
  latencyMs: number | null;
  error?: string;
}

const MQTT_BROKERS = [
  'wss://broker.emqx.io:8084/mqtt',
  'wss://broker.hivemq.com:8884/mqtt',
];

export function normalizeRoomCode(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, '')
    .replace(/^HYP/, '')
    .slice(0, 6);
}

export function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let out = '';
  const arr = new Uint32Array(4);
  crypto.getRandomValues(arr);
  for (let i = 0; i < 4; i++) {
    out += chars[arr[i] % chars.length];
  }
  return out;
}

export class MultiplayerRoom<TState = unknown, TAction = unknown> {
  private roomCode: string;
  private role: NetRole;
  private senderId: string;
  private seq = 0;
  private seenMsgIds = new Set<string>();

  private bc: BroadcastChannel | null = null;
  private mqttClients: MqttClient[] = [];
  private peer: Peer | null = null;
  private peerConn: DataConnection | null = null;

  private mqttReady = false;
  private webrtcReady = false;
  private localReady = false;
  private opponentSeenAt = 0;
  private latencyMs: number | null = null;
  private pingTimer: number | null = null;
  private destroyed = false;

  private onMessageCb: (env: NetEnvelope<any>) => void;
  private onStatusCb: (status: ConnectionStatus) => void;

  constructor(opts: {
    roomCode: string;
    role: NetRole;
    onMessage: (env: NetEnvelope<any>) => void;
    onStatus: (status: ConnectionStatus) => void;
  }) {
    this.roomCode = normalizeRoomCode(opts.roomCode);
    this.role = opts.role;
    this.senderId = `${opts.role}_${Math.random().toString(36).slice(2, 10)}`;
    this.onMessageCb = opts.onMessage;
    this.onStatusCb = opts.onStatus;
  }

  public start(): void {
    this.setupBroadcastChannel();
    this.setupMqtt();
    this.setupPeerJs();

    this.pingTimer = window.setInterval(() => {
      if (this.destroyed) return;
      this.send('PING', { sentAt: Date.now() });
      this.emitStatus();
    }, 3500);

    // Announce immediately and retry a couple times during handshake
    setTimeout(() => !this.destroyed && this.announcePresence(), 250);
    setTimeout(() => !this.destroyed && this.announcePresence(), 1400);
    setTimeout(() => !this.destroyed && this.announcePresence(), 3200);
  }

  public announcePresence(): void {
    if (this.role === 'guest') {
      this.send('HELLO', { guestId: this.senderId });
      this.send('SYNC_REQUEST', {});
    } else {
      this.send('PING', { sentAt: Date.now() });
    }
  }

  public sendState(state: TState): void {
    this.send('STATE_UPDATE', state);
  }

  public sendAction(action: TAction): void {
    this.send('PLAYER_ACTION', action);
  }

  public requestSync(): void {
    this.send('SYNC_REQUEST', {});
  }

  public sendEmoji(emoji: string): void {
    this.send('CHAT_EMOJI', { emoji });
  }

  private send(type: NetEnvelope['type'], payload: unknown): void {
    if (this.destroyed) return;
    this.seq += 1;
    const env: NetEnvelope = {
      msgId: `${this.senderId}_${this.seq}_${Math.random().toString(36).slice(2, 7)}`,
      roomCode: this.roomCode,
      senderId: this.senderId,
      role: this.role,
      type,
      seq: this.seq,
      payload,
      ts: Date.now(),
    };
    this.seenMsgIds.add(env.msgId);
    const raw = JSON.stringify(env);

    // 1. BroadcastChannel (instant same-device tabs)
    if (this.bc) {
      try {
        this.bc.postMessage(raw);
      } catch {
        // ignore
      }
    }

    // 2. WebRTC DataChannel
    if (this.peerConn && this.peerConn.open) {
      try {
        this.peerConn.send(raw);
      } catch {
        // ignore
      }
    }

    // 3. MQTT over WSS (works across 4G/5G/Wi-Fi anywhere)
    const topic = this.getTopic();
    for (const client of this.mqttClients) {
      if (client.connected) {
        client.publish(topic, raw, { qos: 0 });
      }
    }
  }

  private handleIncomingRaw(raw: unknown): void {
    if (this.destroyed) return;
    let env: NetEnvelope;
    try {
      env = typeof raw === 'string' ? JSON.parse(raw) : (raw as NetEnvelope);
    } catch {
      return;
    }
    if (!env || !env.msgId || env.roomCode !== this.roomCode) return;
    if (env.senderId === this.senderId) return;
    if (this.seenMsgIds.has(env.msgId)) return;

    this.seenMsgIds.add(env.msgId);
    if (this.seenMsgIds.size > 1500) {
      const first = this.seenMsgIds.values().next().value;
      if (first) this.seenMsgIds.delete(first);
    }

    const wasConnected = this.isOpponentAlive();
    this.opponentSeenAt = Date.now();

    if (env.type === 'PING') {
      const sentAt = (env.payload as { sentAt?: number })?.sentAt;
      if (sentAt) {
        this.latencyMs = Math.max(1, Math.min(2000, Date.now() - sentAt));
      }
      if (!wasConnected) {
        this.emitStatus();
        if (this.role === 'guest') {
          this.send('HELLO', { guestId: this.senderId });
        }
      }
      return;
    }

    if (env.type === 'HELLO' && this.role === 'host') {
      this.send('WELCOME', { hostId: this.senderId });
    }

    this.emitStatus();
    this.onMessageCb(env);
  }

  private getTopic(): string {
    return `hypercore_tcg_2026/rooms/${this.roomCode}/bus`;
  }

  private setupBroadcastChannel(): void {
    if (typeof BroadcastChannel === 'undefined') return;
    try {
      this.bc = new BroadcastChannel(`hypercore_room_${this.roomCode}`);
      this.localReady = true;
      this.bc.onmessage = (ev) => {
        this.handleIncomingRaw(ev.data);
      };
      this.emitStatus();
    } catch {
      // ignore
    }
  }

  private setupMqtt(): void {
    const topic = this.getTopic();
    for (const url of MQTT_BROKERS) {
      try {
        const client = mqtt.connect(url, {
          clientId: `hyp_${this.roomCode}_${this.senderId}_${Math.random().toString(36).slice(2, 6)}`,
          clean: true,
          connectTimeout: 7000,
          reconnectPeriod: 2500,
        });
        client.on('connect', () => {
          if (this.destroyed) {
            client.end(true);
            return;
          }
          client.subscribe(topic, { qos: 0 }, (err) => {
            if (!err) {
              this.mqttReady = true;
              this.emitStatus();
              this.announcePresence();
            }
          });
        });
        client.on('message', (_t, payload) => {
          this.handleIncomingRaw(payload.toString());
        });
        client.on('close', () => {
          this.mqttReady = this.mqttClients.some((c) => c.connected);
          this.emitStatus();
        });
        client.on('error', () => {
          // silently allow fallback broker / WebRTC to work
        });
        this.mqttClients.push(client);
      } catch {
        // ignore
      }
    }
  }

  private setupPeerJs(): void {
    try {
      const hostPeerId = `hypercore-tcg-2026-host-${this.roomCode}`;
      const myPeerId =
        this.role === 'host'
          ? hostPeerId
          : `hypercore-tcg-2026-guest-${this.roomCode}-${Math.random().toString(36).slice(2, 7)}`;

      const peer = new Peer(myPeerId);
      this.peer = peer;

      peer.on('open', () => {
        if (this.destroyed) return;
        if (this.role === 'guest') {
          const conn = peer.connect(hostPeerId, { reliable: true });
          this.bindPeerConn(conn);
        }
      });

      peer.on('connection', (conn) => {
        if (this.destroyed) return;
        this.bindPeerConn(conn);
      });

      peer.on('error', () => {
        // MQTT + BroadcastChannel seamlessly cover any PeerJS signaling hiccup
      });
    } catch {
      // ignore
    }
  }

  private bindPeerConn(conn: DataConnection): void {
    this.peerConn = conn;
    conn.on('open', () => {
      if (this.destroyed) return;
      this.webrtcReady = true;
      this.opponentSeenAt = Date.now();
      this.emitStatus();
      this.announcePresence();
    });
    conn.on('data', (data) => {
      this.handleIncomingRaw(data);
    });
    conn.on('close', () => {
      this.webrtcReady = false;
      this.emitStatus();
    });
  }

  private isOpponentAlive(): boolean {
    return this.opponentSeenAt > 0 && Date.now() - this.opponentSeenAt < 12000;
  }

  private emitStatus(): void {
    if (this.destroyed) return;
    let transport: ConnectionStatus['transport'] = 'none';
    if (this.webrtcReady && this.mqttReady) transport = 'hybrid';
    else if (this.webrtcReady) transport = 'webrtc';
    else if (this.mqttReady) transport = 'mqtt';
    else if (this.localReady) transport = 'local';

    this.onStatusCb({
      connected: this.mqttReady || this.webrtcReady || this.localReady,
      peerConnected: this.isOpponentAlive() || this.webrtcReady,
      transport,
      roomCode: this.roomCode,
      role: this.role,
      latencyMs: this.latencyMs,
    });
  }

  public destroy(): void {
    this.destroyed = true;
    if (this.pingTimer) {
      clearInterval(this.pingTimer);
      this.pingTimer = null;
    }
    if (this.bc) {
      this.bc.close();
      this.bc = null;
    }
    for (const c of this.mqttClients) {
      try {
        c.end(true);
      } catch {
        // ignore
      }
    }
    this.mqttClients = [];
    if (this.peerConn) {
      try {
        this.peerConn.close();
      } catch {
        // ignore
      }
      this.peerConn = null;
    }
    if (this.peer) {
      try {
        this.peer.destroy();
      } catch {
        // ignore
      }
      this.peer = null;
    }
  }
}
