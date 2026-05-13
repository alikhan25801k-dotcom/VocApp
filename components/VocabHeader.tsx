'use client';
import { useAppStore } from '@/lib/store';
import { Flame, Book, Settings, X } from 'lucide-react';

export function VocabHeader() {
  const { currentView, setCurrentView, currentStudyMode, streak } = useAppStore();

  const getTitle = () => {
    switch (currentView) {
      case 'home': return 'Vocat Clone';
      case 'settings': return 'Settings';
      case 'wordlist': return 'Dictionary';
      case 'study': return currentStudyMode ? currentStudyMode.charAt(0).toUpperCase() + currentStudyMode.slice(1) : 'Study';
      default: return 'Vocat Clone';
    }
  };

  const isHomeView = currentView !== 'study' && currentView !== 'wordlist' && currentView !== 'settings';

  return (
    <header className="z-10 bg-blue-500 font-medium text-white shadow-md dark:bg-gray-800">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between p-4">
        <div className="flex items-center gap-2 text-lg">
          <span>{getTitle()}</span>
        </div>
        
        <div className="flex items-center gap-4">
          <div 
            className="flex items-center gap-1 rounded-full px-2 py-1 text-sm font-bold shadow-sm"
            style={{
              color: streak > 0 ? '#ff9800' : 'rgba(255,255,255,0.7)',
              backgroundColor: streak > 0 ? 'rgba(255, 152, 0, 0.15)' : 'transparent'
            }}
            title="Daily Streak"
          >
            <Flame size={18} fill={streak > 0 ? 'currentColor' : 'none'} color={streak > 0 ? 'currentColor' : 'rgba(255,255,255,0.7)'} />
            <span>{streak}</span>
          </div>

          {currentView === 'home' ? (
            <>
              <button onClick={() => setCurrentView('wordlist')} className="hover:opacity-80 active:scale-95">
                <Book size={24} />
              </button>
              <button onClick={() => setCurrentView('settings')} className="hover:opacity-80 active:scale-95">
                <Settings size={24} />
              </button>
            </>
          ) : (
            <button onClick={() => setCurrentView('home')} className="hover:opacity-80 active:scale-95">
              <X size={24} />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
