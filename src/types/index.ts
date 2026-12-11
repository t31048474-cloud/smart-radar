export type Priority = 'LOW' | 'NORMAL' | 'HIGH';
export type TaskStatus = 'TODO' | 'ACTIVE' | 'COMPLETED' | 'EXPIRED';
export type RepeatInterval = 'NONE' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
export type UserRole = 'ADMIN' | 'MODERATOR' | 'MEMBER';
export type NotificationPriority = 'WHISPER' | 'STANDARD' | 'NABATE';
export type ThemeMode = 'day' | 'night' | 'neon';
export type ProximityBand = 'far' | 'approaching' | 'nearby' | 'active';

export interface Coordinates {
  lat: number;
  lng: number;
}

export interface UserPrivacySettings {
  locationSharing: boolean;
  groupVisibility: boolean;
  activityRecognition: boolean;
  bluetoothTracking: boolean;
  smartHandoffEnabled: boolean;
  dataRetentionDays: number;
}

export interface User {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: UserRole;
  coords: Coordinates;
  speedKmH: number;
  isOnline: boolean;
  lastActive: string;
  batteryPercent: number;
  privacy: UserPrivacySettings;
}

export interface LocationItem {
  id: string;
  name: string;
  category: 'supermarket' | 'pharmacy' | 'home' | 'school' | 'office' | 'custom';
  address: string;
  coords: Coordinates;
  defaultRadius: number; // in meters
  icon: string;
}

export interface EyeCheckProof {
  id: string;
  imageUrl: string;
  verifiedAt: string;
  label: string;
  confidence: number;
  verifiedBy: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  category: 'shopping' | 'errand' | 'health' | 'home' | 'work';
  priority: Priority;
  status: TaskStatus;
  assigneeId: string;
  creatorId: string;
  groupId?: string;
  locationId: string;
  locationName: string;
  coords: Coordinates;
  radius: number; // in meters
  deadline?: string;
  repeat: RepeatInterval;
  eyeCheck: boolean;
  eyeCheckProof?: EyeCheckProof;
  createdAt: string;
  updatedAt: string;
  // Computed distance & state for active user
  computedDistance?: number;
  proximityBand?: ProximityBand;
  insideGeofence?: boolean;
}

export interface GroupMember {
  userId: string;
  role: UserRole;
  joinedAt: string;
}

export interface Group {
  id: string;
  name: string;
  category: 'family' | 'home' | 'work' | 'community';
  icon: string;
  description: string;
  memberCount: number;
  members: GroupMember[];
  geofenceIds: string[];
  createdBy: string;
  createdAt: string;
}

export interface Geofence {
  id: string;
  name: string;
  coords: Coordinates;
  radius: number;
  color: string;
  locationId: string;
  activeTaskCount: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  type: 'GEOFENCE_ENTER' | 'GEOFENCE_EXIT' | 'TASK_ASSIGNED' | 'SMART_HANDOFF' | 'EYE_CHECK' | 'SYSTEM' | 'CRITICAL';
  priority: NotificationPriority;
  createdAt: string;
  read: boolean;
  taskId?: string;
  actionLabel?: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userAvatar: string;
  type: 'GEOFENCE_ENTER' | 'TASK_CREATED' | 'TASK_COMPLETED' | 'HANDOFF' | 'EYE_CHECK' | 'GEOFENCE_EXIT';
  title: string;
  details: string;
  locationName?: string;
  distanceMeters?: number;
}

export interface SubscriptionPlan {
  id: 'freemium' | 'profit' | 'platinum';
  name: string;
  tagline: string;
  price: string;
  priceNum: number;
  period: string;
  badge?: string;
  popular?: boolean;
  features: string[];
  maxGroups: number | 'Unlimited';
  maxMembers: number | 'Unlimited';
  maxGeofences: number | 'Unlimited';
  eyeCheck: boolean;
  criticalAlerts: boolean;
  color: string;
}

export type NavigationTab = 
  | 'dashboard' 
  | 'tasks' 
  | 'map' 
  | 'groups' 
  | 'calendar' 
  | 'activity' 
  | 'eye-check' 
  | 'subscription' 
  | 'settings';
