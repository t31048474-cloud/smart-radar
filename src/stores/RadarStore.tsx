import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { 
  User, 
  Task, 
  LocationItem, 
  Group, 
  Geofence, 
  ActivityLog, 
  NavigationTab, 
  ThemeMode, 
  Coordinates, 
  NotificationItem,
  UserPrivacySettings,
  UserRole
} from '../types';
import { 
  INITIAL_USERS, 
  INITIAL_LOCATIONS, 
  INITIAL_TASKS, 
  INITIAL_GROUPS, 
  INITIAL_GEOFENCES, 
  INITIAL_ACTIVITIES 
} from '../mock/demoData';
import { TRANSLATIONS, Language } from '../i18n/translations';
import { locationService } from '../services/location/LocationService';
import { notificationService } from '../services/notification/NotificationService';
import { audioService } from '../services/audio/AudioService';
import { realtimeBus } from '../services/realtime/RealtimeBus';
import confetti from 'canvas-confetti';

interface RadarContextType {
  // Localization
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof typeof TRANSLATIONS.en) => string;

  // Authentication
  isAuthenticated: boolean;
  currentUser: User;
  users: User[];
  login: (email: string, password?: string) => Promise<boolean>;
  register: (name: string, email: string, role?: UserRole) => Promise<boolean>;
  logout: () => void;

  // Domain entities
  tasks: Task[];
  locations: LocationItem[];
  groups: Group[];
  geofences: Geofence[];
  activities: ActivityLog[];
  theme: ThemeMode;
  activeTab: NavigationTab;
  notifications: NotificationItem[];
  unreadNotifCount: number;
  isSimulatorOpen: boolean;
  isCreateTaskModalOpen: boolean;
  isEyeCheckModalOpen: boolean;
  activeEyeCheckTaskId: string | null;
  hasCompletedOnboarding: boolean;
  currentPlanId: 'freemium' | 'profit' | 'platinum';
  isMuted: boolean;
  isSearching: string;
  selectedCategoryFilter: string;

  // Computed
  nearbyTasks: Task[];
  activeGeofenceCount: number;
  stats: {
    totalTasks: number;
    completedTasks: number;
    nearbyCount: number;
    activeHandoffCount: number;
  };

  // Actions
  setCurrentUser: (userId: string) => void;
  updateUserCoords: (coords: Coordinates, speedKmH?: number) => void;
  stepUserTowardsLocation: (locationId: string) => void;
  jumpUserToGeofence: (locationId: string) => void;
  createTask: (data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => void;
  updateTask: (taskId: string, patch: Partial<Task>) => void;
  completeTask: (taskId: string) => void;
  assignTask: (taskId: string, assigneeId: string) => void;
  deleteTask: (taskId: string) => void;
  setTheme: (theme: ThemeMode) => void;
  setActiveTab: (tab: NavigationTab) => void;
  toggleSimulator: (open?: boolean) => void;
  openCreateTaskModal: () => void;
  closeCreateTaskModal: () => void;
  openEyeCheckModal: (taskId?: string) => void;
  closeEyeCheckModal: () => void;
  upgradeSubscription: (planId: 'freemium' | 'profit' | 'platinum') => void;
  updateCurrentUserPrivacy: (patch: Partial<UserPrivacySettings>) => void;
  toggleMute: () => void;
  completeOnboarding: () => void;
  resetOnboarding: () => void;
  resetDemoData: () => void;
  setSearchQuery: (query: string) => void;
  setCategoryFilter: (category: string) => void;
  addActivity: (activity: Omit<ActivityLog, 'id' | 'timestamp'>) => void;
}

const RadarContext = createContext<RadarContextType | null>(null);

export const RadarProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Localization State
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem('smart_radar_language') as Language) || 'ru';
  });

  const setLanguage = useCallback((lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('smart_radar_language', lang);
  }, []);

  const t = useCallback(
    (key: keyof typeof TRANSLATIONS.en): string => {
      const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
      return (dict as Record<string, string>)[key] || TRANSLATIONS.en[key] || key;
    },
    [language]
  );

  // Persistence initialization
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean>(() => {
    return localStorage.getItem('smart_radar_onboarding_done') === 'true';
  });

  const [theme, setThemeState] = useState<ThemeMode>(() => {
    return (localStorage.getItem('smart_radar_theme') as ThemeMode) || 'neon';
  });

  const [activeTab, setActiveTabState] = useState<NavigationTab>('dashboard');
  const [currentPlanId, setCurrentPlanId] = useState<'freemium' | 'profit' | 'platinum'>(() => {
    return (localStorage.getItem('smart_radar_user_plan') as 'freemium' | 'profit' | 'platinum') || 'profit';
  });
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [isSimulatorOpen, setIsSimulatorOpen] = useState<boolean>(false);
  const [isCreateTaskModalOpen, setIsCreateTaskModalOpen] = useState<boolean>(false);
  const [isEyeCheckModalOpen, setIsEyeCheckModalOpen] = useState<boolean>(false);
  const [activeEyeCheckTaskId, setActiveEyeCheckTaskId] = useState<string | null>(null);
  const [isSearching, setSearchQuery] = useState<string>('');
  const [selectedCategoryFilter, setCategoryFilter] = useState<string>('all');

  // Core entities
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('smart_radar_users');
    return saved ? JSON.parse(saved) : INITIAL_USERS;
  });

  // Authentication State
  const [currentUserId, setCurrentUserId] = useState<string | null>(() => {
    return localStorage.getItem('smart_radar_auth_user_id');
  });

  const isAuthenticated = Boolean(currentUserId);

  const [locations] = useState<LocationItem[]>(INITIAL_LOCATIONS);

  const [tasks, setTasks] = useState<Task[]>(() => {
    const saved = localStorage.getItem('smart_radar_tasks');
    return saved ? JSON.parse(saved) : INITIAL_TASKS;
  });

  const [groups, setGroups] = useState<Group[]>(() => {
    const saved = localStorage.getItem('smart_radar_groups');
    return saved ? JSON.parse(saved) : INITIAL_GROUPS;
  });

  const [geofences] = useState<Geofence[]>(INITIAL_GEOFENCES);

  const [activities, setActivities] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem('smart_radar_activities');
    return saved ? JSON.parse(saved) : INITIAL_ACTIVITIES;
  });

  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadNotifCount, setUnreadNotifCount] = useState<number>(0);

  // Active user reference
  const currentUser = useMemo(() => {
    if (!currentUserId) return users[0];
    return users.find((u) => u.id === currentUserId) || users[0];
  }, [users, currentUserId]);

  // Auth Methods
  const login = useCallback(
    async (email: string): Promise<boolean> => {
      const existingUser = users.find((u) => u.email.toLowerCase() === email.toLowerCase());
      if (existingUser) {
        setCurrentUserId(existingUser.id);
        localStorage.setItem('smart_radar_auth_user_id', existingUser.id);
        audioService.playStandardAlert();
        notificationService.send('Welcome Back', `Authenticated as ${existingUser.name}`, 'STANDARD');
        return true;
      }
      return false;
    },
    [users]
  );

  const register = useCallback(
    async (name: string, email: string, role: UserRole = 'ADMIN'): Promise<boolean> => {
      const newUser: User = {
        id: `usr-${Date.now()}`,
        name,
        email,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        role,
        coords: { lat: 37.7749, lng: -122.4194 },
        speedKmH: 4.8,
        isOnline: true,
        lastActive: 'Just now',
        batteryPercent: 95,
        privacy: {
          locationSharing: true,
          groupVisibility: true,
          activityRecognition: true,
          bluetoothTracking: true,
          smartHandoffEnabled: true,
          dataRetentionDays: 30,
        },
      };

      setUsers((prev) => [newUser, ...prev]);
      setCurrentUserId(newUser.id);
      localStorage.setItem('smart_radar_auth_user_id', newUser.id);
      audioService.playGeofenceEnter();
      notificationService.send('Account Created', `Welcome to Smart Radar, ${newUser.name}!`, 'STANDARD');
      return true;
    },
    []
  );

  const logout = useCallback(() => {
    setCurrentUserId(null);
    localStorage.removeItem('smart_radar_auth_user_id');
    audioService.playWhisper();
    setActiveTabState('dashboard');
  }, []);

  // Apply theme classes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('dark', 'theme-night', 'theme-neon');

    if (theme === 'day') {
      root.classList.remove('dark');
    } else if (theme === 'night') {
      root.classList.add('dark', 'theme-night');
    } else {
      root.classList.add('dark', 'theme-neon');
    }
    localStorage.setItem('smart_radar_theme', theme);
  }, [theme]);

  // Sync notification listener
  useEffect(() => {
    const unsubscribe = notificationService.subscribe((list) => {
      setNotifications(list);
      setUnreadNotifCount(list.filter((n) => !n.read).length);
    });
    return unsubscribe;
  }, []);

  // Save tasks to LocalStorage
  useEffect(() => {
    localStorage.setItem('smart_radar_tasks', JSON.stringify(tasks));
  }, [tasks]);

  // Save users to LocalStorage
  useEffect(() => {
    localStorage.setItem('smart_radar_users', JSON.stringify(users));
  }, [users]);

  // Save activities
  useEffect(() => {
    localStorage.setItem('smart_radar_activities', JSON.stringify(activities));
  }, [activities]);

  // Save groups
  useEffect(() => {
    localStorage.setItem('smart_radar_groups', JSON.stringify(groups));
  }, [groups]);

  // Helper to add activity log
  const addActivity = useCallback(
    (item: Omit<ActivityLog, 'id' | 'timestamp'>) => {
      const newLog: ActivityLog = {
        ...item,
        id: `act-${Date.now()}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setActivities((prev) => [newLog, ...prev.slice(0, 49)]);
    },
    []
  );

  // Compute live distance, proximity band, and insideGeofence for each task
  const enrichedTasks = useMemo(() => {
    return tasks.map((task) => {
      const distance = locationService.calculateDistance(currentUser.coords, task.coords);
      const band = locationService.getProximityBand(distance, task.radius);
      const inside = distance <= task.radius;

      return {
        ...task,
        computedDistance: distance,
        proximityBand: band,
        insideGeofence: inside,
      };
    });
  }, [tasks, currentUser.coords]);

  // Filter tasks for search and categories
  const filteredTasks = useMemo(() => {
    return enrichedTasks.filter((task) => {
      const matchesSearch =
        task.title.toLowerCase().includes(isSearching.toLowerCase()) ||
        task.locationName.toLowerCase().includes(isSearching.toLowerCase()) ||
        task.description.toLowerCase().includes(isSearching.toLowerCase());

      const matchesCat =
        selectedCategoryFilter === 'all' || task.category === selectedCategoryFilter;

      return matchesSearch && matchesCat;
    });
  }, [enrichedTasks, isSearching, selectedCategoryFilter]);

  // Nearby tasks (within 1000m and TODO or ACTIVE)
  const nearbyTasks = useMemo(() => {
    return enrichedTasks
      .filter((t) => (t.status === 'TODO' || t.status === 'ACTIVE') && (t.computedDistance || 0) <= 1200)
      .sort((a, b) => (a.computedDistance || 0) - (b.computedDistance || 0));
  }, [enrichedTasks]);

  // Stats
  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.status === 'COMPLETED').length;
    const nearby = nearbyTasks.length;
    return {
      totalTasks: total,
      completedTasks: completed,
      nearbyCount: nearby,
      activeHandoffCount: 1,
    };
  }, [tasks, nearbyTasks]);

  // Geofence trigger listener when user coordinates update
  const checkGeofenceTriggers = useCallback(
    (newCoords: Coordinates, speed: number) => {
      enrichedTasks.forEach((task) => {
        if (task.status === 'COMPLETED' || task.status === 'EXPIRED') return;

        const prevDist = locationService.calculateDistance(currentUser.coords, task.coords);
        const newDist = locationService.calculateDistance(newCoords, task.coords);

        const wasInside = prevDist <= task.radius;
        const isNowInside = newDist <= task.radius;

        if (!wasInside && isNowInside) {
          const speedType = locationService.getSpeedType(speed);
          const priority = task.priority === 'HIGH' ? 'NABATE' : 'STANDARD';

          audioService.playGeofenceEnter();

          notificationService.send(
            `📍 You're near ${task.locationName}`,
            `"${task.title}" is ready within ${task.radius}m perimeter. (${speedType})`,
            priority,
            'GEOFENCE_ENTER',
            task.id,
            'View Task'
          );

          addActivity({
            userId: currentUser.id,
            userName: currentUser.name,
            userAvatar: currentUser.avatar,
            type: 'GEOFENCE_ENTER',
            title: `Entered ${task.locationName}`,
            details: `Proximity trigger: ${task.title} (${Math.round(newDist)}m away)`,
            locationName: task.locationName,
            distanceMeters: Math.round(newDist),
          });

          realtimeBus.publish('GEOFENCE_TRIGGER', {
            taskId: task.id,
            locationName: task.locationName,
            distance: newDist,
          });
        }
      });
    },
    [enrichedTasks, currentUser, addActivity]
  );

  // Update current user coordinates
  const updateUserCoords = useCallback(
    (coords: Coordinates, speedKmH: number = 4.8) => {
      checkGeofenceTriggers(coords, speedKmH);

      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id
            ? { ...u, coords, speedKmH, lastActive: 'Just now' }
            : u
        )
      );

      realtimeBus.publish('LOCATION_UPDATE', { userId: currentUser.id, coords, speedKmH });
    },
    [currentUser, checkGeofenceTriggers]
  );

  // Move user 30% closer towards a target location
  const stepUserTowardsLocation = useCallback(
    (locationId: string) => {
      const loc = locations.find((l) => l.id === locationId);
      if (!loc) return;

      const nextCoords = locationService.stepTowards(currentUser.coords, loc.coords, 0.35);
      updateUserCoords(nextCoords, 4.8);
      audioService.playRadarPing();
    },
    [locations, currentUser.coords, updateUserCoords]
  );

  // Jump user directly inside the geofence perimeter of a location
  const jumpUserToGeofence = useCallback(
    (locationId: string) => {
      const loc = locations.find((l) => l.id === locationId);
      if (!loc) return;

      const targetCoords: Coordinates = {
        lat: loc.coords.lat + 0.0001,
        lng: loc.coords.lng + 0.0001,
      };

      updateUserCoords(targetCoords, 4.8);
    },
    [locations, updateUserCoords]
  );

  // Switch active user profile
  const setCurrentUser = useCallback((userId: string) => {
    setCurrentUserId(userId);
    localStorage.setItem('smart_radar_auth_user_id', userId);
    audioService.playWhisper();
    realtimeBus.publish('USER_SWITCH', { userId });
  }, []);

  // Create Task
  const createTask = useCallback(
    (data: Omit<Task, 'id' | 'createdAt' | 'updatedAt'>) => {
      const newTask: Task = {
        ...data,
        id: `tsk-${Date.now()}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      setTasks((prev) => [newTask, ...prev]);

      notificationService.send(
        'Task Created',
        `"${newTask.title}" added at ${newTask.locationName}`,
        'STANDARD',
        'TASK_ASSIGNED',
        newTask.id
      );

      addActivity({
        userId: currentUser.id,
        userName: currentUser.name,
        userAvatar: currentUser.avatar,
        type: 'TASK_CREATED',
        title: 'Task Created',
        details: `Created "${newTask.title}" for ${newTask.locationName}`,
        locationName: newTask.locationName,
      });

      realtimeBus.publish('TASK_CREATED', newTask);
    },
    [currentUser, addActivity]
  );

  // Update Task
  const updateTask = useCallback((taskId: string, patch: Partial<Task>) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, ...patch, updatedAt: new Date().toISOString() } : t))
    );
    realtimeBus.publish('TASK_UPDATE', { taskId, patch });
  }, []);

  // Complete Task (with magnetic sound & confetti)
  const completeTask = useCallback(
    (taskId: string) => {
      const task = tasks.find((t) => t.id === taskId);
      if (!task) return;

      audioService.playTaskComplete();

      try {
        confetti({
          particleCount: 70,
          spread: 60,
          origin: { y: 0.75 },
          colors: ['#22C55E', '#10B981', '#3B82F6', '#F59E0B'],
        });
      } catch {
        // Confetti fallback
      }

      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId ? { ...t, status: 'COMPLETED', updatedAt: new Date().toISOString() } : t
        )
      );

      addActivity({
        userId: currentUser.id,
        userName: currentUser.name,
        userAvatar: currentUser.avatar,
        type: 'TASK_COMPLETED',
        title: 'Task Completed',
        details: `Completed "${task.title}" at ${task.locationName}`,
        locationName: task.locationName,
      });

      notificationService.send(
        '✓ Task Completed',
        `"${task.title}" was marked as completed.`,
        'WHISPER',
        'SYSTEM',
        taskId
      );

      realtimeBus.publish('TASK_COMPLETED', { taskId });
    },
    [tasks, currentUser, addActivity]
  );

  // Assign Task to another member
  const assignTask = useCallback(
    (taskId: string, assigneeId: string) => {
      const targetUser = users.find((u) => u.id === assigneeId);
      const task = tasks.find((t) => t.id === taskId);
      if (!targetUser || !task) return;

      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId ? { ...t, assigneeId, updatedAt: new Date().toISOString() } : t
        )
      );

      audioService.playStandardAlert();

      notificationService.send(
        'Smart Handoff Dispatched',
        `Assigned "${task.title}" to ${targetUser.name}`,
        'STANDARD',
        'SMART_HANDOFF',
        taskId
      );

      addActivity({
        userId: targetUser.id,
        userName: targetUser.name,
        userAvatar: targetUser.avatar,
        type: 'HANDOFF',
        title: 'Smart Handoff Reassigned',
        details: `Task "${task.title}" handed off to ${targetUser.name}`,
        locationName: task.locationName,
      });

      realtimeBus.publish('HANDOFF_TRIGGER', { taskId, assigneeId });
    },
    [users, tasks, addActivity]
  );

  // Delete Task
  const deleteTask = useCallback((taskId: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    audioService.playWhisper();
  }, []);

  // Update privacy settings
  const updateCurrentUserPrivacy = useCallback(
    (patch: Partial<UserPrivacySettings>) => {
      setUsers((prev) =>
        prev.map((u) =>
          u.id === currentUser.id
            ? { ...u, privacy: { ...u.privacy, ...patch } }
            : u
        )
      );
      notificationService.send('Privacy Updated', 'Your location privacy preferences have been saved.', 'WHISPER');
    },
    [currentUser.id]
  );

  // Theme switcher
  const setTheme = useCallback((newTheme: ThemeMode) => {
    setThemeState(newTheme);
  }, []);

  // Active Tab switcher
  const setActiveTab = useCallback((tab: NavigationTab) => {
    setActiveTabState(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Modals & Simulator
  const toggleSimulator = useCallback((open?: boolean) => {
    setIsSimulatorOpen((prev) => (open !== undefined ? open : !prev));
  }, []);

  const openCreateTaskModal = useCallback(() => setIsCreateTaskModalOpen(true), []);
  const closeCreateTaskModal = useCallback(() => setIsCreateTaskModalOpen(false), []);

  const openEyeCheckModal = useCallback((taskId?: string) => {
    setActiveEyeCheckTaskId(taskId || null);
    setIsEyeCheckModalOpen(true);
  }, []);

  const closeEyeCheckModal = useCallback(() => {
    setIsEyeCheckModalOpen(false);
    setActiveEyeCheckTaskId(null);
  }, []);

  const upgradeSubscription = useCallback((planId: 'freemium' | 'profit' | 'platinum') => {
    setCurrentPlanId(planId);
    localStorage.setItem('smart_radar_user_plan', planId);
    audioService.playStandardAlert();
    notificationService.send('Plan Upgraded', `You are now on the ${planId.toUpperCase()} plan!`, 'STANDARD');
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      audioService.setMuted(next);
      return next;
    });
  }, []);

  const completeOnboarding = useCallback(() => {
    localStorage.setItem('smart_radar_onboarding_done', 'true');
    setHasCompletedOnboarding(true);
    audioService.playRadarPing();
  }, []);

  const resetOnboarding = useCallback(() => {
    localStorage.removeItem('smart_radar_onboarding_done');
    setHasCompletedOnboarding(false);
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem('smart_radar_tasks');
    localStorage.removeItem('smart_radar_users');
    localStorage.removeItem('smart_radar_activities');
    localStorage.removeItem('smart_radar_groups');
    localStorage.removeItem('smart_radar_notifications_v1');
    localStorage.removeItem('smart_radar_eye_check_proofs_v1');
    localStorage.removeItem('smart_radar_auth_user_id');
    localStorage.removeItem('smart_radar_user_plan');
    setUsers(INITIAL_USERS);
    setTasks(INITIAL_TASKS);
    setGroups(INITIAL_GROUPS);
    setActivities(INITIAL_ACTIVITIES);
    setCurrentUserId(null);
    notificationService.clearAll();
    audioService.playStandardAlert();
  }, []);

  return (
    <RadarContext.Provider
      value={{
        language,
        setLanguage,
        t,
        isAuthenticated,
        currentUser,
        users,
        login,
        register,
        logout,
        tasks: filteredTasks,
        locations,
        groups,
        geofences,
        activities,
        theme,
        activeTab,
        notifications,
        unreadNotifCount,
        isSimulatorOpen,
        isCreateTaskModalOpen,
        isEyeCheckModalOpen,
        activeEyeCheckTaskId,
        hasCompletedOnboarding,
        currentPlanId,
        isMuted,
        isSearching,
        selectedCategoryFilter,
        nearbyTasks,
        activeGeofenceCount: geofences.length,
        stats,
        setCurrentUser,
        updateUserCoords,
        stepUserTowardsLocation,
        jumpUserToGeofence,
        createTask,
        updateTask,
        completeTask,
        assignTask,
        deleteTask,
        setTheme,
        setActiveTab,
        toggleSimulator,
        openCreateTaskModal,
        closeCreateTaskModal,
        openEyeCheckModal,
        closeEyeCheckModal,
        upgradeSubscription,
        updateCurrentUserPrivacy,
        toggleMute,
        completeOnboarding,
        resetOnboarding,
        resetDemoData,
        setSearchQuery,
        setCategoryFilter,
        addActivity,
      }}
    >
      {children}
    </RadarContext.Provider>
  );
};

export const useRadar = () => {
  const context = useContext(RadarContext);
  if (!context) {
    throw new Error('useRadar must be used within a RadarProvider');
  }
  return context;
};
