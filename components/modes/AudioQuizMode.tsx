import { useEffect, useState } from 'react';
import { Word } from '@/lib/types';
import { useAppStore } from '@/lib/store';
import { Volume2 } from 'lucide-react';

export default function AudioQuizMode({ data, pool, onNext }: { data: Word, pool: Word[], onNext: () => void }) {
  const store = useAppStore();
  const [options, setOptions] = useState<Word[]>([]);
  const [answered, setAnswered] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const speak = () => {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(data.word);
    u.lang = 'en-US';
    window.speechSynthesis.speak(u);
  };

  useEffect(() => {
    setAnswered(false);
    setSelectedId(null);
    let opts = [data];
    let others = pool.filter(w => w.id !== data.id).sort(() => 0.5 - Math.random());
    for(let i=0; i<3; i++) {
      if (others[i]) opts.push(others[i]);
      else opts.push({ id: -Math.random(), meaning: "Dummy " + i } as Word);
    }
    setOptions(opts.sort(() => 0.5 - Math.random()));
    speak();
  }, [data, pool]);

  const handleSelect = (opt: Word) => {
    if (answered) return;
    store.updateStreak();
    setAnswered(true);
    setSelectedId(opt.id);
    
    if (opt.id === data.id) {
      store.increaseMastery(data.id);
      setTimeout(onNext, 1200);
    } else {
      store.markMistake(data.id);
    }
  };

  return (
    <div className="flex w-full max-w-sm md:max-w-xl flex-col items-center p-4">
      <button 
        onClick={speak}
        className="mb-6 flex h-24 w-24 items-center justify-center rounded-full bg-blue-500 text-white shadow-lg transition-transform active:scale-95"
      >
        <Volume2 size={48} />
      </button>

      <div className="mb-4 text-sm font-medium text-gray-500 dark:text-gray-400">What did you hear?</div>
      
      <div className="flex w-full flex-col gap-2">
        {options.map(opt => {
          let bg = 'bg-gray-50 dark:bg-gray-700';
          let border = 'border-gray-200 dark:border-gray-600';
          let text = 'text-gray-900 dark:text-gray-100';

          if (answered) {
            if (opt.id === data.id) {
              bg = 'bg-green-100 dark:bg-green-900/30';
              border = 'border-green-500';
              text = 'text-green-800 dark:text-green-200';
            } else if (opt.id === selectedId) {
              bg = 'bg-red-100 dark:bg-red-900/30';
              border = 'border-red-500';
              text = 'text-red-800 dark:text-red-200';
            }
          }

          return (
            <button 
              key={opt.id}
              onClick={() => handleSelect(opt)}
              disabled={answered}
              className={`flex w-full flex-col items-center justify-center rounded-lg border p-4 text-center transition-colors ${bg} ${border} ${text}`}
            >
              {answered && (opt.id === data.id || opt.id === selectedId) && (
                <span className="mb-1 text-sm font-bold opacity-70">
                  {opt.id === data.id ? data.word : ''} 
                </span>
              )}
              <span className="text-lg">{opt.meaning}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
