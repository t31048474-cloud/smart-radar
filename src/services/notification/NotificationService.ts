import { NotificationItem, NotificationPriority } from '../../types';
import { audioService } from '../audio/AudioService';
import { realtimeBus } from '../realtime/RealtimeBus';

class NotificationService {
  private notifications: NotificationItem[] = [];
  private listeners: Set<(notifications: NotificationItem[]) => void> = new Set();
  private readonly STORAGE_KEY = 'smart_radar_notifications_v1';

  constructor() {
    this.loadFromStorage();
  }

  private loadFromStorage() {
    try {
      const saved = localStorage.getItem(this.STORAGE_KEY);
      if (saved) {
        this.notifications = JSON.parse(saved);
      } else {
        // Initial pre-seeded notifications
        this.notifications = [
          {
            id: 'notif-1',
            title: 'Welcome to Smart Radar',
            message: 'Radar Core initialized. 2 tasks detected in your 500m perimeter.',
            type: 'SYSTEM',
            priority: 'STANDARD',
            createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            read: false,
          },
          {
            id: 'notif-2',
            title: '📍 Approaching Supermarket',
            message: 'Task "Buy fresh oat milk & avocados" is ready (320m away).',
            type: 'GEOFENCE_ENTER',
            priority: 'STANDARD',
            createdAt: new Date(Date.now() - 1000 * 60 * 5).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            read: true,
          }
        ];
        this.saveToStorage();
      }
    } catch {
      this.notifications = [];
    }
  }

  private saveToStorage() {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.notifications));
    } catch {
      // Storage error
    }
  }

  public getNotifications(): NotificationItem[] {
    return [...this.notifications];
  }

  public getUnreadCount(): number {
    return this.notifications.filter((n) => !n.read).length;
  }

  public subscribe(listener: (notifications: NotificationItem[]) => void): () => void {
    this.listeners.add(listener);
    listener([...this.notifications]);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.saveToStorage();
    this.listeners.forEach((l) => l([...this.notifications]));
  }

  public send(
    title: string,
    message: string,
    priority: NotificationPriority = 'STANDARD',
    type: NotificationItem['type'] = 'SYSTEM',
    taskId?: string,
    actionLabel?: string
  ): NotificationItem {
    const newNotif: NotificationItem = {
      id: `notif-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
      title,
      message,
      type,
      priority,
      createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      read: false,
      taskId,
      actionLabel,
    };

    this.notifications.unshift(newNotif);
    // Keep max 50 recent notifications
    if (this.notifications.length > 50) {
      this.notifications = this.notifications.slice(0, 50);
    }

    this.notify();

    // Trigger priority sound
    switch (priority) {
      case 'WHISPER':
        audioService.playWhisper();
        break;
      case 'STANDARD':
        audioService.playStandardAlert();
        break;
      case 'NABATE':
        audioService.playNabateAlert();
        break;
    }

    // Try Web Notification if supported and permitted
    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, {
          body: message,
          icon: '/favicon.ico',
        });
      } catch {
        // Notification ignored
      }
    }

    // Publish to Realtime Bus
    realtimeBus.publish('NOTIFICATION_NEW', newNotif);

    return newNotif;
  }

  public markAsRead(id: string) {
    this.notifications = this.notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
    this.notify();
  }

  public markAllAsRead() {
    this.notifications = this.notifications.map((n) => ({ ...n, read: true }));
    this.notify();
  }

  public clearAll() {
    this.notifications = [];
    this.notify();
  }

  public async requestBrowserPermission(): Promise<boolean> {
    if (typeof window !== 'undefined' && 'Notification' in window) {
      const result = await Notification.requestPermission();
      return result === 'granted';
    }
    return false;
  }
}

export const notificationService = new NotificationService();
