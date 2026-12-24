/**
 * WebSocket Client yang terhubung otomatis ke TikFinity Desktop (default ws://127.0.0.1:21213/)
 * dengan auto-reconnect exponential backoff dan manajemen status koneksi.
 */

const EventEmitter = require('events');
const WebSocket = require('ws');
const { parseTikFinityPayload } = require('./tikfinityParser');

class TikFinityBridge extends EventEmitter {
  constructor(url = 'ws://127.0.0.1:21213/', autoConnect = true) {
    super();
    this.url = url;
    this.autoConnect = autoConnect;
    this.ws = null;
    this.status = 'disconnected'; // disconnected | connecting | connected | error
    this.lastError = null;
    this.lastEventAt = null;
    this.eventCount = 0;
    this.reconnectTimer = null;
    this.reconnectAttempts = 0;
    this.stopped = false;
  }

  getStatus() {
    return {
      url: this.url,
      autoConnect: this.autoConnect,
      status: this.status,
      lastError: this.lastError,
      lastEventAt: this.lastEventAt,
      eventCount: this.eventCount,
      reconnectAttempts: this.reconnectAttempts
    };
  }

  setStatus(nextStatus, err = null) {
    this.status = nextStatus;
    this.lastError = err ? String(err.message || err) : null;
    this.emit('status', this.getStatus());
  }

  start() {
    this.stopped = false;
    if (!this.autoConnect) {
      this.setStatus('disconnected');
      return;
    }
    this.connect();
  }

  updateUrl(newUrl, autoConnect = true) {
    const trimmed = String(newUrl || '').trim();
    if (!/^wss?:\/\//i.test(trimmed)) {
      throw new Error('URL TikFinity harus diawali ws:// atau wss://');
    }
    this.url = trimmed;
    this.autoConnect = Boolean(autoConnect);
    this.reconnectAttempts = 0;
    this.disconnect();
    if (this.autoConnect) {
      this.stopped = false;
      this.connect();
    } else {
      this.setStatus('disconnected');
    }
  }

  connect() {
    if (this.stopped) return;
    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    clearTimeout(this.reconnectTimer);
    this.setStatus('connecting');

    try {
      const ws = new WebSocket(this.url, { handshakeTimeout: 5000 });
      this.ws = ws;

      ws.on('open', () => {
        if (this.ws !== ws) return;
        this.reconnectAttempts = 0;
        this.setStatus('connected');
      });

      ws.on('message', (buffer) => {
        if (this.ws !== ws) return;
        const text = buffer.toString('utf8');
        const parsed = parseTikFinityPayload(text);
        if (!parsed) return;
        this.lastEventAt = Date.now();
        this.eventCount += 1;
        this.emit('event', parsed, 'tikfinity-ws');
      });

      ws.on('error', (err) => {
        if (this.ws !== ws) return;
        this.setStatus('error', err);
      });

      ws.on('close', () => {
        if (this.ws !== ws) return;
        this.ws = null;
        if (this.stopped || !this.autoConnect) {
          this.setStatus('disconnected');
          return;
        }
        this.setStatus('disconnected', this.lastError ? new Error(this.lastError) : null);
        this.scheduleReconnect();
      });
    } catch (err) {
      this.setStatus('error', err);
      this.scheduleReconnect();
    }
  }

  scheduleReconnect() {
    if (this.stopped || !this.autoConnect) return;
    clearTimeout(this.reconnectTimer);
    this.reconnectAttempts += 1;
    const delayMs = Math.min(15000, 1500 * Math.pow(1.4, Math.min(this.reconnectAttempts, 6)));
    this.reconnectTimer = setTimeout(() => this.connect(), Math.round(delayMs));
  }

  disconnect() {
    this.stopped = true;
    clearTimeout(this.reconnectTimer);
    if (this.ws) {
      const old = this.ws;
      this.ws = null;
      try {
        old.removeAllListeners();
        old.terminate();
      } catch {
        // ignore
      }
    }
  }
}

module.exports = { TikFinityBridge };
