import { useEffect, useState } from 'react';
import { Word } from '@/lib/types';
import { useAppStore } from '@/lib/store';

export default function ScrambleMode({ data, onNext }: { data: Word, onNext: () => void }) {
  const store = useAppStore();
  const [letters, setLetters] = useState<{ char: string, id: number }[]>([]);
  const [answer, setAnswer] = useState<{ char: string, id: number }[]>([]);
  const [feedback, setFeedback] = useState<{text: string, color: string} | null>(null);

  useEffect(() => {
    setFeedback(null);
    setAnswer([]);
    const arr = data.word.split('').map((char, i) => ({ char, id: i })).sort(() => 0.5 - Math.random());
    setLetters(arr);
  }, [data]);

  const handleSelect = (item: { char: string, id: number }) => {
    if (answer.find(a => a.id === item.id)) return;
    const newAnswer = [...answer, item];
    setAnswer(newAnswer);
    
    if (newAnswer.length === data.word.length) {
      store.updateStreak();
      const str = newAnswer.map(a => a.char).join('');
      if (str.toLowerCase() === data.word.toLowerCase()) {
        setFeedback({ text: "Perfect!", color: "text-green-500" });
        store.increaseMastery(data.id);
        setTimeout(onNext, 1000);
      } else {
        setFeedback({ text: `Wrong! It is ${data.word}`, color: "text-red-500" });
        store.markMistake(data.id);
        setTimeout(() => {
          setAnswer([]);
          setFeedback(null);
        }, 1500);
      }
    }
  };

  const handleDeselect = (item: { char: string, id: number }) => {
    setAnswer(answer.filter(a => a.id !== item.id));
  };

  return (
    <div className="flex w-full max-w-sm md:max-w-2xl flex-col items-center p-4">
      <div className="mb-4 text-center text-lg font-medium text-blue-500">{data.meaning}</div>
      
      <div className="mb-6 flex min-h-[50px] w-full flex-wrap justify-center gap-2 rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800">
        {answer.map((item, i) => (
          <div 
            key={i} 
            onClick={() => handleDeselect(item)}
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border-2 border-blue-500 bg-white text-xl font-bold text-gray-900 shadow-sm active:scale-95 dark:bg-gray-700 dark:text-gray-100"
          >
            {item.char}
          </div>
        ))}
        {answer.length === 0 && <span className="opacity-50">Tap letters below</span>}
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {letters.map(item => {
          const isSelected = answer.some(a => a.id === item.id);
          return (
            <div 
              key={item.id}
              onClick={() => handleSelect(item)}
              className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-lg border-2 text-xl font-bold shadow-sm transition-all active:scale-95
                ${isSelected ? 'pointer-events-none border-transparent bg-gray-200 text-transparent dark:bg-gray-800' : 'border-gray-300 bg-white text-gray-900 dark:border-gray-600 dark:bg-gray-700 dark:text-gray-100'}
              `}
            >
              {item.char}
            </div>
          );
        })}
      </div>

      <div className={`mt-4 h-8 text-lg font-bold ${feedback?.color || ''}`}>
        {feedback?.text}
      </div>
    </div>
  );
}
