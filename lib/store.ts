import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Word, Folder, StudyMode, ViewState } from './types';

const defaultData: Word[] = [
  { id: 1, folderId: 'default', word: "Ubiquitous", pos: "adj", meaning: "Present everywhere", context: "Smartphones are ubiquitous.", mastery: 0 },
  { id: 2, folderId: 'default', word: "Ephemeral", pos: "adj", meaning: "Short-lived", context: "Fashions are ephemeral.", mastery: 1 },
  { id: 3, folderId: 'default', word: "Mitigate", pos: "verb", meaning: "Make less severe", context: "To mitigate the pain.", mastery: 0 },
  { id: 4, folderId: 'default', word: "Pragmatic", pos: "adj", meaning: "Practical", context: "A pragmatic approach.", mastery: 2 },
  { id: 5, folderId: 'default', word: "Cacophony", pos: "noun", meaning: "Harsh discordance of sound", context: "A cacophony of alarms.", mastery: 0 },
  { id: 6, folderId: 'default', word: "Enigma", pos: "noun", meaning: "A mysterious person or thing", context: "He remained an enigma.", mastery: 3 }
];

export interface AppState {
  allWords: Word[];
  folders: Folder[];
  activeFolderId: string;
  mistakeIds: number[];
  isReviewMode: boolean;
  currentView: ViewState;
  currentStudyMode: StudyMode | null;
  currentIndex: number;
  streak: number;
  lastStudyDate: string | null;
  isDarkMode: boolean;
  
  // Actions
  setAllWords: (words: Word[]) => void;
  setFolders: (folders: Folder[]) => void;
  setActiveFolderId: (id: string) => void;
  toggleReviewMode: () => void;
  setCurrentView: (view: ViewState) => void;
  startStudy: (mode: StudyMode) => void;
  nextWord: (activeListLength: number) => void;
  prevWord: (activeListLength: number) => void;
  markMistake: (wordId: number) => void;
  unmarkMistake: (wordId: number) => void;
  increaseMastery: (wordId: number) => void;
  updateStreak: () => void;
  addWord: (word: Omit<Word, 'id' | 'mastery'>) => void;
  updateWord: (word: Word) => void;
  deleteWord: (wordId: number) => void;
  addFolder: (name: string) => void;
  deleteFolder: (folderId: string) => void;
  setDarkMode: (isDark: boolean) => void;
  resetAll: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      allWords: defaultData,
      folders: [{ id: 'default', name: 'Default Vocabulary' }],
      activeFolderId: 'default',
      mistakeIds: [],
      isReviewMode: false,
      currentView: 'home',
      currentStudyMode: null,
      currentIndex: 0,
      streak: 0,
      lastStudyDate: null,
      isDarkMode: false,

      setAllWords: (words) => set({ allWords: words }),
      setFolders: (folders) => set({ folders }),
      setActiveFolderId: (id) => set({ activeFolderId: id, isReviewMode: false }),
      toggleReviewMode: () => set((state) => ({ isReviewMode: !state.isReviewMode })),
      setCurrentView: (view) => set({ currentView: view }),
      startStudy: (mode) => {
        get().updateStreak();
        set({ currentStudyMode: mode, currentView: 'study', currentIndex: 0 });
      },
      nextWord: (len) => set((state) => ({ currentIndex: len > 0 ? (state.currentIndex + 1) % len : 0 })),
      prevWord: (len) => set((state) => ({ currentIndex: len > 0 ? (state.currentIndex - 1 + len) % len : 0 })),
      
      markMistake: (wordId) => set((state) => ({
        mistakeIds: Array.from(new Set([...state.mistakeIds, wordId])),
        allWords: state.allWords.map(w => w.id === wordId ? { ...w, mastery: 0 } : w)
      })),
      unmarkMistake: (wordId) => set((state) => ({
        mistakeIds: state.mistakeIds.filter(id => id !== wordId)
      })),
      increaseMastery: (wordId) => set((state) => {
        if (state.isReviewMode) return state; // Don't increase mastery in review mode
        return {
          allWords: state.allWords.map(w => w.id === wordId ? { ...w, mastery: Math.min(3, w.mastery + 1) } : w)
        };
      }),
      
      updateStreak: () => set((state) => {
        const today = new Date().toDateString();
        if (state.lastStudyDate !== today) {
          const lastDate = state.lastStudyDate ? new Date(state.lastStudyDate) : null;
          let newStreak = state.streak;
          if (lastDate) {
            const diffDays = Math.ceil(Math.abs(new Date(today).getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));
            if (diffDays === 1) newStreak += 1;
            else if (diffDays > 1) newStreak = 1;
          } else {
            newStreak = 1;
          }
          return { streak: newStreak, lastStudyDate: today };
        }
        return state;
      }),

      addWord: (word) => set((state) => {
        const maxId = state.allWords.reduce((max, w) => Math.max(max, w.id), 0);
        return { allWords: [...state.allWords, { ...word, id: maxId + 1, mastery: 0 }] };
      }),
      updateWord: (word) => set((state) => ({
        allWords: state.allWords.map(w => w.id === word.id ? word : w)
      })),
      deleteWord: (wordId) => set((state) => ({
        allWords: state.allWords.filter(w => w.id !== wordId),
        mistakeIds: state.mistakeIds.filter(id => id !== wordId)
      })),
      
      addFolder: (name) => set((state) => ({
        folders: [...state.folders, { id: 'folder_' + Date.now(), name }]
      })),
      deleteFolder: (folderId) => set((state) => ({
        folders: state.folders.filter(f => f.id !== folderId),
        allWords: state.allWords.filter(w => w.folderId !== folderId),
        activeFolderId: state.activeFolderId === folderId ? 'default' : state.activeFolderId
      })),
      
      setDarkMode: (isDark) => set({ isDarkMode: isDark }),
      resetAll: () => set({
        allWords: defaultData,
        folders: [{ id: 'default', name: 'Default Vocabulary' }],
        activeFolderId: 'default',
        mistakeIds: [],
        streak: 0,
        lastStudyDate: null
      })
    }),
    {
      name: 'vocat-storage'
    }
  )
);

export const useActiveList = () => {
  const { allWords, activeFolderId, isReviewMode, mistakeIds } = useAppStore();
  if (isReviewMode && mistakeIds.length > 0) {
    let list = allWords.filter(w => mistakeIds.includes(w.id) && w.folderId === activeFolderId);
    if (list.length === 0) list = allWords.filter(w => mistakeIds.includes(w.id));
    return list;
  }
  return allWords.filter(w => w.folderId === activeFolderId);
};
