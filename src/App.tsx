import React from 'react';
import { RadarProvider, useRadar } from './stores/RadarStore';
import { OnboardingScreen } from './features/onboarding/OnboardingScreen';
import { AuthScreen } from './features/auth/AuthScreen';
import { Sidebar } from './components/navigation/Sidebar';
import { Header } from './components/navigation/Header';
import { BottomNav } from './components/navigation/BottomNav';
import { DashboardScreen } from './features/dashboard/DashboardScreen';
import { TaskListScreen } from './features/tasks/TaskListScreen';
import { InteractiveMapScreen } from './features/map/InteractiveMapScreen';
import { SmartHandoffScreen } from './features/handoff/SmartHandoffScreen';
import { GroupsScreen } from './features/groups/GroupsScreen';
import { CalendarScreen } from './features/calendar/CalendarScreen';
import { ActivityTimelineScreen } from './features/activity/ActivityTimelineScreen';
import { EyeCheckScreen } from './features/eye-check/EyeCheckScreen';
import { SubscriptionScreen } from './features/subscription/SubscriptionScreen';
import { SettingsScreen } from './features/settings/SettingsScreen';
import { CreateTaskModal } from './features/tasks/CreateTaskModal';
import { EyeCheckModal } from './features/eye-check/EyeCheckModal';
import { LocationSimulatorPanel } from './features/simulator/LocationSimulatorPanel';

const AppContent: React.FC = () => {
  const { hasCompletedOnboarding, completeOnboarding, isAuthenticated, activeTab } = useRadar();

  // 1. Show First-Launch Onboarding if user hasn't completed it
  if (!hasCompletedOnboarding) {
    return <OnboardingScreen onComplete={completeOnboarding} />;
  }

  // 2. Show Auth Screen if user has not created an account or signed in
  if (!isAuthenticated) {
    return <AuthScreen />;
  }

  // 3. Render active tab view
  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardScreen />;
      case 'tasks':
        return <TaskListScreen />;
      case 'map':
        return <InteractiveMapScreen />;
      case 'groups':
        return <GroupsScreen />;
      case 'calendar':
        return <CalendarScreen />;
      case 'activity':
        return <ActivityTimelineScreen />;
      case 'eye-check':
        return <EyeCheckScreen />;
      case 'subscription':
        return <SubscriptionScreen />;
      case 'settings':
        return <SettingsScreen />;
      default:
        return <SmartHandoffScreen />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-950 text-slate-100 selection:bg-emerald-500 selection:text-slate-950 font-sans">
      {/* Desktop Navigation Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">
        <Header />

        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 pb-24 lg:pb-12">
          {renderActiveView()}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <BottomNav />

      {/* Floating Modals & Simulator Tools */}
      <CreateTaskModal />
      <EyeCheckModal />
      <LocationSimulatorPanel />
    </div>
  );
};

export function App() {
  return (
    <RadarProvider>
      <AppContent />
    </RadarProvider>
  );
}

export default App;
