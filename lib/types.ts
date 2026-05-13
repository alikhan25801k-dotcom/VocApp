export interface Word {
  id: number;
  folderId: string;
  word: string;
  pos?: string;
  meaning: string;
  context: string;
  mastery: number; // 0 to 3
}

export interface Folder {
  id: string;
  name: string;
}

export type StudyMode = 
  | 'flashcard' | 'blinker' | 'quiz' | 'dictation' | 'fillblank' 
  | 'scramble' | 'pronounce' | 'truefalse' | 'match' | 'strike' 
  | 'sentence' | 'audioquiz' | 'smartreview' | 'swipe' 
  | 'timeattack' | 'whack';

export type ViewState = 'home' | 'settings' | 'wordlist' | 'study';
