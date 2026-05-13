'use client';
import { useAppStore, useActiveList } from '@/lib/store';
import { Play, ChevronLeft, ChevronRight, Volume2, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

// Import modes (We'll implement these next)
import FlashcardMode from '../modes/FlashcardMode';
import QuizMode from '../modes/QuizMode';
import DictationMode from '../modes/DictationMode';
import FillBlankMode from '../modes/FillBlankMode';
import ScrambleMode from '../modes/ScrambleMode';
import PronounceMode from '../modes/PronounceMode';
import TrueFalseMode from '../modes/TrueFalseMode';
import MatchMode from '../modes/MatchMode';
import StrikeMode from '../modes/StrikeMode';
import SentenceMode from '../modes/SentenceMode';
import AudioQuizMode from '../modes/AudioQuizMode';
import WhackMode from '../modes/WhackMode';
import SmartReviewMode from '../modes/SmartReviewMode';
import SwipeMode from '../modes/SwipeMode';
import TimeAttackMode from '../modes/TimeAttackMode';

export function StudyView() {
  const store = useAppStore();
  const activeList = useActiveList();
  const [gameOverResult, setGameOverResult] = useState<number | null>(null);

  const mode = store.currentStudyMode;

  const handleNext = () => {
    store.nextWord(activeList.length);
  };

  const speak = () => {
    if (activeList.length === 0) return;
    const word = activeList[store.currentIndex].word;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(word);
    u.lang = 'en-US';
    window.speechSynthesis.speak(u);
  };

  const handleGameOver = (score: number) => {
    setGameOverResult(score);
  };

  if (activeList.length === 0) return <div className="p-4 text-center mt-20">No words found in this folder.</div>;

  if (gameOverResult !== null) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-4 text-center">
        <h2 className="mb-2 text-3xl font-bold">Game Over!</h2>
        <div className="mb-4 text-6xl">🏆</div>
        <div className="mb-8 text-2xl text-gray-500 dark:text-gray-400">
          Final Score: <br/><span className="mt-2 inline-block text-5xl font-bold text-blue-500">{gameOverResult}</span>
        </div>
        <button 
          onClick={() => { setGameOverResult(null); store.startStudy(mode!); }}
          className="rounded-xl bg-blue-500 px-8 py-4 text-lg font-bold text-white shadow-lg active:scale-95"
        >
          Play Again
        </button>
      </div>
    );
  }

  const data = activeList[store.currentIndex];
  
  const hideControls = ['smartreview', 'swipe', 'timeattack', 'whack'].includes(mode!);
  const hideProgress = ['timeattack', 'whack'].includes(mode!);

  return (
    <div className="mx-auto flex h-full w-full max-w-4xl flex-col p-4 md:p-6 lg:p-8">
      <div className="relative mb-4 flex flex-1 flex-col overflow-hidden rounded-xl bg-white shadow-sm dark:bg-gray-800">
        
        {!hideProgress && (
          <div className="border-b border-gray-200 p-4 text-center text-sm text-gray-500 dark:border-gray-700 dark:text-gray-400">
            {store.currentIndex + 1} / {activeList.length}
          </div>
        )}

        <div className="flex flex-1 flex-col items-center justify-center p-2 text-center overflow-y-auto">
          {mode === 'flashcard' && <FlashcardMode data={data} />}
          {mode === 'blinker' && <FlashcardMode data={data} isBlinker onNext={handleNext} />}
          {mode === 'quiz' && <QuizMode data={data} onNext={handleNext} pool={store.allWords} />}
          {mode === 'dictation' && <DictationMode data={data} speak={speak} onNext={handleNext} />}
          {mode === 'fillblank' && <FillBlankMode data={data} onNext={handleNext} />}
          {mode === 'scramble' && <ScrambleMode data={data} onNext={handleNext} />}
          {mode === 'pronounce' && <PronounceMode data={data} onNext={handleNext} />}
          {mode === 'truefalse' && <TrueFalseMode data={data} onNext={handleNext} pool={store.allWords} />}
          {mode === 'match' && <MatchMode onNext={handleNext} activeList={activeList} />}
          {mode === 'strike' && <StrikeMode data={data} onNext={handleNext} />}
          {mode === 'sentence' && <SentenceMode data={data} onNext={handleNext} />}
          {mode === 'audioquiz' && <AudioQuizMode data={data} onNext={handleNext} pool={store.allWords} />}
          {mode === 'whack' && <WhackMode activeList={activeList} allWords={store.allWords} onGameOver={handleGameOver} />}
          {mode === 'smartreview' && <SmartReviewMode activeList={activeList} />}
          {mode === 'swipe' && <SwipeMode activeList={activeList} />}
          {mode === 'timeattack' && <TimeAttackMode activeList={activeList} allWords={store.allWords} onGameOver={handleGameOver} />}
        </div>
      </div>

      {!hideControls && (
        <div className="flex justify-around rounded-xl bg-white p-4 shadow-sm dark:bg-gray-800">
          <button onClick={speak} className="rounded-full p-2 hover:bg-gray-100 active:scale-95 dark:hover:bg-gray-700">
            <Volume2 size={28} />
          </button>
          <button onClick={() => store.prevWord(activeList.length)} className="rounded-full p-2 hover:bg-gray-100 active:scale-95 dark:hover:bg-gray-700">
            <ChevronLeft size={28} />
          </button>
          <button onClick={handleNext} className="rounded-full p-2 text-blue-500 hover:bg-gray-100 active:scale-95 dark:hover:bg-gray-700">
            <Play size={36} fill="currentColor" />
          </button>
          <button onClick={() => { store.markMistake(data.id); handleNext(); }} className="rounded-full p-2 text-red-500 hover:bg-gray-100 active:scale-95 dark:hover:bg-gray-700">
            <X size={28} />
          </button>
        </div>
      )}
    </div>
  );
}
