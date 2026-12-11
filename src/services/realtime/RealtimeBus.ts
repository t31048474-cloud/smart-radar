// Realtime Event Bus supporting multi-tab BroadcastChannel and internal Pub/Sub

type EventCallback<T = unknown> = (data: T) => void;

export type RealtimeEventType = 
  | 'GEOFENCE_TRIGGER'
  | 'TASK_UPDATE'
  | 'TASK_COMPLETED'
  | 'TASK_CREATED'
  | 'LOCATION_UPDATE'
  | 'HANDOFF_TRIGGER'
  | 'EYE_CHECK_VERIFIED'
  | 'NOTIFICATION_NEW'
  | 'USER_SWITCH';

export interface RealtimeEventPayload<T = unknown> {
  type: RealtimeEventType;
  payload: T;
  timestamp: string;
  senderId?: string;
}

class RealtimeBus {
  private listeners: Map<RealtimeEventType, Set<EventCallback<unknown>>> = new Map();
  private broadcastChannel: BroadcastChannel | null = null;

  constructor() {
    if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
      try {
        this.broadcastChannel = new BroadcastChannel('smart_radar_realtime_lane');
        this.broadcastChannel.onmessage = (event) => {
          if (event.data && event.data.type) {
            this.notifyListeners(event.data.type, event.data.payload, false);
          }
        };
      } catch {
        // Fallback for environments where BroadcastChannel is blocked
      }
    }
  }

  public subscribe<T>(eventType: RealtimeEventType, callback: EventCallback<T>): () => void {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    const callbackWrapper = callback as EventCallback<unknown>;
    this.listeners.get(eventType)!.add(callbackWrapper);

    return () => {
      this.listeners.get(eventType)?.delete(callbackWrapper);
    };
  }

  public publish<T>(eventType: RealtimeEventType, payload: T, broadcast: boolean = true) {
    this.notifyListeners(eventType, payload, true);

    if (broadcast && this.broadcastChannel) {
      try {
        this.broadcastChannel.postMessage({
          type: eventType,
          payload,
          timestamp: new Date().toISOString(),
        });
      } catch {
        // Broadcast failed
      }
    }
  }

  private notifyListeners<T>(eventType: RealtimeEventType, payload: T, _isOrigin: boolean) {
    const callbacks = this.listeners.get(eventType);
    if (callbacks) {
      callbacks.forEach((cb) => {
        try {
          cb(payload);
        } catch (err) {
          console.error(`[RealtimeBus] Error in listener for ${eventType}:`, err);
        }
      });
    }
  }
}

export const realtimeBus = new RealtimeBus();
