/**
 * External non-React data store simulating network telemetry
 * (e.g. WebSocket latency, online status, bandwidth)
 */

export interface NetworkTelemetry {
  isOnline: boolean;
  downlinkSpeedMbps: number;
  rttMs: number;
}

class TelemetryStore {
  private state: NetworkTelemetry = {
    isOnline: true,
    downlinkSpeedMbps: 25.4,
    rttMs: 32,
  };

  private listeners = new Set<() => void>();

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  // ✅ The store maintains an immutable snapshot reference internally
  getSnapshot = (): NetworkTelemetry => {
    return this.state;
  };

  // Simulate incoming WebSocket telemetry ping
  simulatePing = () => {
    const isOnline = Math.random() > 0.1;
    const downlinkSpeedMbps = isOnline ? +(Math.random() * 40 + 10).toFixed(1) : 0;
    const rttMs = isOnline ? Math.floor(Math.random() * 50 + 20) : 999;

    // Mutate state to a fresh immutable object reference
    this.state = {
      isOnline,
      downlinkSpeedMbps,
      rttMs,
    };

    // Notify external subscribers
    this.listeners.forEach((listener) => listener());
  };

  // Direct raw state reader (used by buggy getSnapshot implementations)
  getRawValues = () => {
    return {
      isOnline: this.state.isOnline,
      downlink: this.state.downlinkSpeedMbps,
      rtt: this.state.rttMs,
    };
  };
}

export const telemetryStore = new TelemetryStore();
