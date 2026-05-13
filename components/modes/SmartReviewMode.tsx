import { useEffect, useState } from 'react';
import { Word } from '@/lib/types';
import { useAppStore } from '@/lib/store';

export default function SmartReviewMode({ activeList }: { activeList: Word[] }) {
  const store = useAppStore();
  const [sortedList, setSortedList] = useState<Word[]>([]);
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  useEffect(() => {
    // Sort by mastery lowest first
    const arr = [...activeList].sort((a, b) => (a.mastery || 0) - (b.mastery || 0));
    setSortedList(arr);
    setIndex(0);
    setShowAnswer(false);
  }, []);

  if (sortedList.length === 0) return null;
  const data = sortedList[index];

  const m = data.mastery || 0;
  let mText = m === 0 ? "New/Forgot" : m === 1 ? "Learning" : m === 2 ? "Familiar" : "Mastered";
  let mColor = m === 0 ? "text-red-500" : m === 1 ? "text-orange-500" : m === 2 ? "text-cyan-500" : "text-green-500";

  const rate = (rating: number) => {
    store.updateStreak();
    if (rating === 0) {
      store.markMistake(data.id);
    } else if (rating === 1) {
      store.unmarkMistake(data.id);
      if (m === 0) store.increaseMastery(data.id);
    } else if (rating === 3) {
      store.updateWord({ ...data, mastery: 3 });
      store.unmarkMistake(data.id);
    }
    
    setIndex((index + 1) % sortedList.length);
    setShowAnswer(false);
  };

  return (
    <div className="flex h-full w-full max-w-lg md:max-w-2xl flex-col items-center justify-center p-4">
      <div className="absolute top-4 text-center text-sm text-gray-500 dark:text-gray-400">
        {index + 1} / {sortedList.length}
      </div>

      <div className={`mb-8 rounded-full px-4 py-1 text-xs font-bold uppercase tracking-widest ${mColor} bg-blue-50 dark:bg-blue-900/10`}>
        Mastery: {mText}
      </div>

      <div className="mb-8 text-5xl font-bold">{data.word}</div>

      {!showAnswer ? (
        <button 
          onClick={() => setShowAnswer(true)}
          className="mt-8 w-full rounded-xl bg-blue-500 px-8 py-4 text-lg font-bold text-white shadow-md transition-transform active:scale-95"
        >
          Show Answer
        </button>
      ) : (
        <div className="flex w-full flex-col items-center animate-in fade-in slide-in-from-bottom-4 duration-300">
          <div className="mb-4 text-3xl text-blue-500">{data.meaning}</div>
          <div className="mb-8 text-center italic text-gray-500 dark:text-gray-400 max-w-[90%]">{data.context}</div>
          
          <div className="mb-2 text-xs text-gray-400">How well did you know this?</div>
          
          <div className="flex w-full gap-2">
            <button onClick={() => rate(0)} className="flex flex-1 flex-col items-center justify-center rounded-lg bg-red-500 py-4 text-white shadow-sm active:scale-95">
              <span className="font-bold">Forgot</span>
              <span className="mt-1 text-[10px] opacity-80">(Reset)</span>
            </button>
            <button onClick={() => rate(1)} className="flex flex-1 flex-col items-center justify-center rounded-lg bg-orange-500 py-4 text-white shadow-sm active:scale-95">
              <span className="font-bold">Hard</span>
              <span className="mt-1 text-[10px] opacity-80">(+1)</span>
            </button>
            <button onClick={() => rate(3)} className="flex flex-1 flex-col items-center justify-center rounded-lg bg-green-500 py-4 text-white shadow-sm active:scale-95">
              <span className="font-bold">Easy</span>
              <span className="mt-1 text-[10px] opacity-80">(Max)</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
