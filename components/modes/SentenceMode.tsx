import { useEffect, useState } from 'react';
import { Word } from '@/lib/types';
import { useAppStore } from '@/lib/store';

export default function SentenceMode({ data, onNext }: { data: Word, onNext: () => void }) {
  const store = useAppStore();
  const [sourceWords, setSourceWords] = useState<string[]>([]);
  const [targetWords, setTargetWords] = useState<string[]>([]);
  const [originalSentence, setOriginalSentence] = useState<string[]>([]);
  const [feedback, setFeedback] = useState<{text: string, color: string} | null>(null);

  useEffect(() => {
    setTargetWords([]);
    setFeedback(null);
    let ctx = data.context?.trim() || `The word is ${data.word}.`;
    let words = ctx.split(/\\s+/);
    if (words.length < 2) words = ["Learning", data.word, "is", "fun!"];
    
    setOriginalSentence([...words]);
    
    let shuffled = [...words].sort(() => 0.5 - Math.random());
    if (shuffled.join(' ') === words.join(' ')) shuffled.reverse();
    setSourceWords(shuffled);
  }, [data]);

  const moveToTarget = (word: string, index: number) => {
    const newSource = [...sourceWords];
    newSource.splice(index, 1);
    setSourceWords(newSource);
    setTargetWords([...targetWords, word]);
  };

  const moveToSource = (word: string, index: number) => {
    const newTarget = [...targetWords];
    newTarget.splice(index, 1);
    setTargetWords(newTarget);
    setSourceWords([...sourceWords, word]);
  };

  const check = () => {
    if (sourceWords.length > 0) return;
    store.updateStreak();
    
    if (targetWords.join(' ') === originalSentence.join(' ')) {
      setFeedback({ text: "Excellent!", color: "text-green-500" });
      store.increaseMastery(data.id);
      setTimeout(onNext, 1200);
    } else {
      setFeedback({ text: "Incorrect order!", color: "text-red-500" });
      store.markMistake(data.id);
    }
  };

  useEffect(() => {
    if (sourceWords.length === 0 && targetWords.length > 0 && !feedback) {
      check();
    }
  }, [sourceWords]);

  return (
    <div className="flex w-full max-w-2xl md:max-w-4xl flex-col p-4">
      <div className="mb-4 text-center text-lg md:text-xl font-medium text-blue-500">{data.meaning}</div>
      <div className="mb-2 text-center text-sm md:text-base font-medium text-gray-500 dark:text-gray-400">Build the sentence:</div>
      
      <div className="mb-4 min-h-[80px] md:min-h-[120px] flex w-full flex-wrap content-start gap-2 rounded-lg border-2 border-dashed border-gray-300 bg-gray-50 p-3 md:p-6 dark:border-gray-600 dark:bg-gray-800/50">
        {targetWords.map((word, i) => (
          <div 
            key={`${word}-${i}`} 
            onClick={() => moveToSource(word, i)}
            className="cursor-pointer rounded-full bg-blue-500 px-4 py-2 md:px-6 md:py-3 text-sm md:text-lg font-medium text-white shadow-sm transition-transform active:scale-95"
          >
            {word}
          </div>
        ))}
      </div>

      <div className="min-h-[80px] flex w-full flex-wrap content-start justify-center gap-2 p-1">
        {sourceWords.map((word, i) => (
          <div 
            key={`${word}-${i}`} 
            onClick={() => moveToTarget(word, i)}
            className="cursor-pointer rounded-full border border-gray-300 bg-white px-4 py-2 md:px-6 md:py-3 text-sm md:text-lg font-medium text-gray-900 shadow-sm transition-transform active:scale-95 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-100"
          >
            {word}
          </div>
        ))}
      </div>

      <div className={`mt-4 text-center h-8 text-xl font-bold ${feedback?.color || ''}`}>
        {feedback?.text}
      </div>
    </div>
  );
}
