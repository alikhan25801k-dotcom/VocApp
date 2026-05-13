'use client';
import { useEffect, useState } from 'react';
import { useAppStore } from '@/lib/store';
import { VocabHeader } from './VocabHeader';
import { HomeView } from './views/HomeView';
import { SettingsView } from './views/SettingsView';
import { WordlistView } from './views/WordlistView';
import { StudyView } from './views/StudyView';

export function AppContainer() {
  const { currentView, isDarkMode } = useAppStore();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    useAppStore.getState().updateStreak();
  }, []);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark', 'dark-mode');
    } else {
      document.documentElement.classList.remove('dark', 'dark-mode');
    }
  }, [isDarkMode]);

  if (!mounted) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-gray-100">
        <div className="flex flex-col items-center">
          <div className="h-10 w-10 animate-spin rounded-full border-4 border-gray-300 border-t-blue-500"></div>
          <p className="mt-4 font-medium">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col overflow-hidden bg-gray-100 text-gray-800 dark:bg-[#121212] dark:text-gray-200">
      <VocabHeader />
      <main className="relative flex w-full flex-1 overflow-y-auto">
        {currentView === 'home' && <HomeView />}
        {currentView === 'settings' && <SettingsView />}
        {currentView === 'wordlist' && <WordlistView />}
        {currentView === 'study' && <StudyView />}
      </main>
    </div>
  );
}
