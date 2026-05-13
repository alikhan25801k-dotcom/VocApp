import { useEffect, useState } from 'react';
import { Word } from '@/lib/types';
import { useAppStore } from '@/lib/store';
import { Check, X } from 'lucide-react';

export default function TrueFalseMode({ data, pool, onNext }: { data: Word, pool: Word[], onNext: () => void }) {
  const store = useAppStore();
  const [isTrue, setIsTrue] = useState(true);
  const [displayedMeaning, setDisplayedMeaning] = useState('');
  const [feedback, setFeedback] = useState<{text: string, color: string} | null>(null);
  const [answered, setAnswered] = useState(false);

  useEffect(() => {
    setAnswered(false);
    setFeedback(null);
    const truth = Math.random() > 0.5;
    if (truth || pool.length <= 1) {
      setIsTrue(true);
      setDisplayedMeaning(data.meaning);
    } else {
      setIsTrue(false);
      let others = pool.filter(w => w.id !== data.id);
      let rand = others[Math.floor(Math.random() * others.length)];
      setDisplayedMeaning(rand.meaning);
    }
  }, [data, pool]);

  const handleSelect = (userChoice: boolean) => {
    if (answered) return;
    setAnswered(true);
    store.updateStreak();
    
    if (userChoice === isTrue) {
      setFeedback({ text: "Correct!", color: "text-green-500" });
      store.increaseMastery(data.id);
      setTimeout(onNext, 800);
    } else {
      setFeedback({ text: "Wrong!", color: "text-red-500" });
      store.markMistake(data.id);
      setTimeout(onNext, 1200);
    }
  };

  return (
    <div className="flex h-full w-full max-w-sm md:max-w-xl flex-col items-center p-4">
      <div className="mt-8 text-center text-4xl font-bold">{data.word}</div>
      <div className="my-4 text-center text-sm text-gray-400">means</div>
      <div className={`text-center text-3xl font-medium ${isTrue && answered && !feedback?.text.includes('Wrong') ? 'text-blue-500' : ''}`}>
        {displayedMeaning}
      </div>
      
      <div className={`mt-8 h-8 text-2xl font-bold ${feedback?.color || ''}`}>
        {feedback?.text}
      </div>

      <div className="mt-auto flex w-full gap-4 pb-4">
        <button 
          disabled={answered}
          onClick={() => handleSelect(false)}
          className="flex flex-1 items-center justify-center rounded-xl border-b-4 border-red-700 bg-red-500 py-6 text-white active:scale-95 active:border-b-0 active:translate-y-1 disabled:opacity-50"
        >
          <X size={40} />
        </button>
        <button 
          disabled={answered}
          onClick={() => handleSelect(true)}
          className="flex flex-1 items-center justify-center rounded-xl border-b-4 border-green-700 bg-green-500 py-6 text-white active:scale-95 active:border-b-0 active:translate-y-1 disabled:opacity-50"
        >
          <Check size={40} />
        </button>
      </div>
    </div>
  );
}
