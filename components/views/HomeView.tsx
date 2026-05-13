'use client';
import { useAppStore, useActiveList } from '@/lib/store';
import { Folder, StudyMode } from '@/lib/types';
import { 
  Layers, LayoutGrid, Type, Puzzle, Mic, 
  CheckSquare, Keyboard, Shapes, HeartCrack, ListOrdered,
  Headphones, Timer, Zap, Brain, BrainCircuit,
  Hammer, Rocket, Gamepad2, RectangleHorizontal, Play, StopCircle, Trash2, CheckCircle2, AlertCircle, Sparkles, FolderPlus
} from 'lucide-react';
import React, { useState } from 'react';

const GAMIFIED_MODES: { id: StudyMode, title: string, subtitle: string, icon: React.ReactNode, color: string, bg: string }[] = [
  { id: 'whack', title: 'Whack-a-Word', subtitle: 'Smash the correct meaning fast!', icon: <Hammer size={36} color="#795548" />, color: '#8d6e63', bg: 'rgba(141, 110, 99, 0.1)' },
];

const CORE_MODES: { id: StudyMode, title: string, icon: React.ReactNode, color: string }[] = [
  { id: 'flashcard', title: 'Flashcard', icon: <RectangleHorizontal size={32} />, color: '#3b82f6' },
  { id: 'quiz', title: 'Quiz', icon: <CheckSquare size={32} />, color: '#3b82f6' },
  { id: 'dictation', title: 'Dictation', icon: <Keyboard size={32} />, color: '#3b82f6' },
  { id: 'fillblank', title: 'Context', icon: <Type size={32} />, color: '#3b82f6' },
  { id: 'scramble', title: 'Scramble', icon: <Puzzle size={32} />, color: '#3b82f6' },
  { id: 'pronounce', title: 'Pronounce', icon: <Mic size={32} />, color: '#3b82f6' },
  { id: 'truefalse', title: 'True/False', icon: <Gamepad2 size={32} />, color: '#3b82f6' },
  { id: 'match', title: 'Match', icon: <Shapes size={32} />, color: '#3b82f6' },
  { id: 'strike', title: 'Word Strike', icon: <HeartCrack size={32} color="#dc3545" />, color: '#dc3545' },
  { id: 'sentence', title: 'Sentence', icon: <ListOrdered size={32} color="#9c27b0" />, color: '#9c27b0' },
  { id: 'audioquiz', title: 'Audio Quiz', icon: <Headphones size={32} color="#ff9800" />, color: '#ff9800' },
  { id: 'timeattack', title: 'Time Attack', icon: <Timer size={32} color="#e91e63" />, color: '#e91e63' },
  { id: 'blinker', title: 'Auto Blinker', icon: <Zap size={32} />, color: '#3b82f6' },
];

export function HomeView() {
  const store = useAppStore();
  const activeList = useActiveList();
  const [isPromptOpen, setIsPromptOpen] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const masteredCount = activeList.filter(w => w.mastery >= 3).length;
  const totalCount = activeList.length;
  const percentage = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;

  const handleStartStudy = (mode: StudyMode) => {
    if (activeList.length === 0) {
      alert("No words to study!");
      return;
    }
    if (['match', 'memory', 'whack'].includes(mode) && activeList.length < 3) {
      alert(`${mode} requires at least 3 words.`);
      return;
    }
    store.startStudy(mode);
  };

  const handleCreateFolder = () => {
    if (newFolderName.trim()) {
      store.addFolder(newFolderName.trim());
      setNewFolderName('');
      setIsPromptOpen(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 p-4 pb-20 md:p-6 lg:p-8">
      
      {/* Stats Card */}
      <div className="rounded-xl bg-gradient-to-br from-blue-500 to-blue-600 p-6 text-white shadow-lg">
        <h3 className="m-0 text-lg font-bold">
          {store.isReviewMode ? "Mistakes Review" : (store.folders.find(f => f.id === store.activeFolderId)?.name || 'Vocabulary')}
        </h3>
        <p className="mb-4 mt-1 text-sm opacity-90">Mastery Progress</p>
        <div className="h-2.5 w-full rounded-full bg-black/20">
          <div 
            className="h-2.5 rounded-full transition-all duration-500 ease-out" 
            style={{ 
              width: `${store.isReviewMode ? 100 : percentage}%`,
              backgroundColor: store.isReviewMode ? '#ef4444' : 'white'
            }}
          />
        </div>
        <div className="mt-2 flex justify-between text-xs font-medium">
          <span>{store.isReviewMode ? `${store.mistakeIds.length} Words` : `${masteredCount} Mastered`}</span>
          <span>{store.isReviewMode ? "Needs Practice" : `${totalCount} Total`}</span>
        </div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 lg:gap-6">
        
        {GAMIFIED_MODES.map((mode, i) => (
          <div 
            key={mode.id}
            onClick={() => handleStartStudy(mode.id)}
            className="col-span-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border p-4 text-center shadow-sm transition-transform active:scale-95 dark:border-gray-700 sm:col-span-3 md:col-span-2"
            style={{ borderColor: mode.color, backgroundColor: mode.bg }}
          >
            <div className="mb-2 text-[#3b82f6]">{mode.icon}</div>
            <div className="text-lg font-bold text-gray-900 dark:text-gray-100">{mode.title}</div>
            <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">{mode.subtitle}</div>
          </div>
        ))}

        <div 
          onClick={() => handleStartStudy('smartreview')}
          className="col-span-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-purple-200 bg-gradient-to-r from-purple-500/10 to-transparent p-4 text-center shadow-sm transition-transform active:scale-95 dark:border-purple-900 sm:col-span-3 md:col-span-2"
        >
          <div className="mb-2"><Brain size={40} color="#673ab7" /></div>
          <div className="text-lg font-bold text-gray-900 dark:text-gray-100">Smart Review (SRS)</div>
          <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">Most effective for long-term memory</div>
        </div>

        <div 
          onClick={() => handleStartStudy('swipe')}
          className="col-span-2 flex cursor-pointer flex-col items-center justify-center rounded-xl border border-orange-200 bg-orange-50 p-4 text-center shadow-sm transition-transform active:scale-95 dark:border-orange-900 dark:bg-orange-900/10 sm:col-span-3 md:col-span-2"
        >
          <div className="mb-2"><Layers size={40} color="#ff5722" /></div>
          <div className="text-lg font-bold text-gray-900 dark:text-gray-100">Swipe Deck</div>
          <div className="mt-1 text-xs text-gray-600 dark:text-gray-400">Rapid triage</div>
        </div>

        {CORE_MODES.map(mode => (
          <div 
            key={mode.id}
            onClick={() => handleStartStudy(mode.id)}
            className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border border-gray-200 bg-white p-6 text-center shadow-sm transition-transform active:scale-95 dark:border-gray-700 dark:bg-gray-800 ${mode.id === 'blinker' ? 'col-span-2 sm:col-span-1' : 'col-span-1'}`}
          >
            <div className="mb-2" style={{ color: mode.color }}>{mode.icon}</div>
            <div className="font-medium text-gray-900 dark:text-gray-100">{mode.title}</div>
          </div>
        ))}
      </div>

      {/* Folders Section */}
      <div className="mt-4">
        <div className="mb-4 flex items-center justify-between px-2">
          <div className="text-lg font-medium text-gray-600 dark:text-gray-400">My Folders</div>
          <button onClick={() => setIsPromptOpen(true)}>
            <FolderPlus size={24} className="text-blue-500" />
          </button>
        </div>

        <div className="flex flex-col gap-2">
          {store.folders.map(folder => (
            <div 
              key={folder.id}
              onClick={() => store.setActiveFolderId(folder.id)}
              className={`flex cursor-pointer items-center justify-between rounded-lg border bg-white p-4 shadow-sm transition-all focus:ring-2 dark:border-gray-700 dark:bg-gray-800 ${
                store.activeFolderId === folder.id && !store.isReviewMode ? 'border-2 border-blue-500 ring-2 ring-blue-500/20' : 'border-gray-200'
              }`}
            >
              <div>
                <h4 className="font-medium text-gray-900 dark:text-gray-100">{folder.name}</h4>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {store.allWords.filter(w => w.folderId === folder.id).length} words
                </p>
              </div>
              {folder.id !== 'default' ? (
                <button 
                  onClick={(e) => { e.stopPropagation(); store.deleteFolder(folder.id); }}
                  className="rounded-full p-2 hover:bg-red-50 dark:hover:bg-red-900/30"
                >
                  <Trash2 size={20} className="text-red-400 hover:text-red-600" />
                </button>
              ) : (
                <CheckCircle2 size={24} className="text-transparent" /> // Placeholder for alignment
              )}
            </div>
          ))}

          <div 
            onClick={() => store.toggleReviewMode()}
            className={`mt-2 flex cursor-pointer items-center justify-between rounded-lg border-2 border-dashed bg-white p-4 shadow-sm transition-all dark:bg-gray-800 ${
              store.isReviewMode ? 'border-red-500 bg-red-50/50 ring-2 ring-red-500/20 dark:bg-red-900/10' : 'border-gray-300 dark:border-gray-600'
            }`}
          >
            <div>
              <h4 className="font-medium text-gray-900 dark:text-gray-100">Mistakes Review</h4>
              <p className="text-sm font-medium text-red-500">
                {store.isReviewMode ? 'Reviewing Active' : `${store.mistakeIds.length} words across app`}
              </p>
            </div>
            <AlertCircle size={28} className="text-red-500" />
          </div>
        </div>
      </div>

      {isPromptOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-sm rounded-xl bg-white p-6 shadow-2xl dark:bg-gray-900">
            <h3 className="mb-4 text-lg font-bold">New Folder</h3>
            <input 
              autoFocus
              value={newFolderName}
              onChange={e => setNewFolderName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleCreateFolder()}
              className="mb-4 w-full rounded-lg border border-gray-300 bg-gray-50 p-3 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800"
              placeholder="Enter folder name"
            />
            <div className="flex justify-end gap-3">
              <button onClick={() => setIsPromptOpen(false)} className="rounded-lg px-4 py-2 font-medium text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-800">Cancel</button>
              <button onClick={handleCreateFolder} className="rounded-lg bg-blue-500 px-4 py-2 font-medium text-white hover:bg-blue-600">Create</button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
