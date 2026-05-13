import { useEffect, useState } from 'react';
import { Word } from '@/lib/types';
import { useAppStore } from '@/lib/store';

export default function QuizMode({ data, pool, onNext }: { data: Word, pool: Word[], onNext: () => void }) {
  const store = useAppStore();
  const [options, setOptions] = useState<Word[]>([]);
  const [answered, setAnswered] = useState(false);
  const [selectedId, setSelectedId] = useState<number | null>(null);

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
  }, [data, pool]);

  const handleSelect = (opt: Word) => {
    if (answered) return;
    store.updateStreak();
    setAnswered(true);
    setSelectedId(opt.id);
    if (opt.id === data.id) {
      store.increaseMastery(data.id);
      setTimeout(onNext, 800);
    } else {
      store.markMistake(data.id);
      // Wait for user to manually click next or auto next after delay
    }
  };

  return (
    <div className="flex w-full max-w-sm md:max-w-xl flex-col items-center p-4">
      <div className="mb-6 text-center text-4xl font-bold">{data.word}</div>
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
              className={`w-full rounded-lg border p-4 text-left text-lg transition-colors active:scale-95 ${bg} ${border} ${text}`}
            >
              {opt.meaning}
            </button>
          );
        })}
      </div>
    </div>
  );
}
