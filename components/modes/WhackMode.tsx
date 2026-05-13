import { useEffect, useState, useRef } from 'react';
import { Word } from '@/lib/types';
import { useAppStore } from '@/lib/store';
import { Clock, Star } from 'lucide-react';

export default function WhackMode({ activeList, allWords, onGameOver }: { activeList: Word[], allWords: Word[], onGameOver: (score: number) => void }) {
  const store = useAppStore();
  const holesCount = 9;
  const [timeLeft, setTimeLeft] = useState(45);
  const [score, setScore] = useState(0);
  const [targetWord, setTargetWord] = useState<Word | null>(null);
  const [moles, setMoles] = useState<{ id: number, up: boolean, word: string, isTarget: boolean, fx: string }[]>(
    Array(holesCount).fill({ id: -1, up: false, word: '', isTarget: false, fx: '' })
  );

  const timerRef = useRef<any>(null);
  const scoreRef = useRef(0);

  useEffect(() => {
    scoreRef.current = 0;
    setTimeLeft(45);
    setScore(0);
    nextRound();
    timerRef.current = setInterval(() => {
      setTimeLeft(t => {
        if (t <= 1) {
          clearInterval(timerRef.current);
          onGameOver(scoreRef.current);
          return 0;
        }
        if (Math.random() > 0.4 && t > 0) {
          spawnMole(false);
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timerRef.current);
  }, [activeList]);

  const nextRound = () => {
    if (activeList.length === 0) return;
    const target = activeList[Math.floor(Math.random() * activeList.length)];
    setTargetWord(target);
    setTimeout(() => spawnMole(true, target), 500);
  };

  const spawnMole = (isTarget: boolean, specificTarget?: Word) => {
    setMoles(current => {
      const emptyIdxs = current.map((m, i) => m.up ? -1 : i).filter(i => i !== -1);
      if (emptyIdxs.length === 0) return current;
      const rIdx = emptyIdxs[Math.floor(Math.random() * emptyIdxs.length)];
      
      let wordData: any = specificTarget;
      if (!isTarget) {
        let pool = allWords.filter(w => w.id !== targetWord?.id);
        wordData = pool[Math.floor(Math.random() * pool.length)] || { word: "Trick", id: -1};
      } else if (!wordData) {
        wordData = targetWord;
      }

      if (!wordData) return current;

      const newMoles = [...current];
      newMoles[rIdx] = { id: wordData.id, up: true, word: wordData.word || '', isTarget, fx: '' };
      
      // Auto hide
      setTimeout(() => {
        setMoles(curr2 => {
          if (curr2[rIdx].id === wordData.id && curr2[rIdx].up) {
            const copy = [...curr2];
            copy[rIdx] = { ...copy[rIdx], up: false };
            if (isTarget) setTimeout(() => spawnMole(true, specificTarget), 1000);
            return copy;
          }
          return curr2;
        });
      }, isTarget ? 1500 : 1000);

      return newMoles;
    });
  };

  const handleWhack = (idx: number, mole: any) => {
    if (!mole.up) return;
    store.updateStreak();

    const isHit = mole.id === targetWord?.id;
    if (isHit) {
      const ds = 20;
      scoreRef.current += ds;
      setScore(scoreRef.current);
      store.increaseMastery(mole.id);
      nextRound();
    } else {
      scoreRef.current = Math.max(0, scoreRef.current - 10);
      setScore(scoreRef.current);
      store.markMistake(targetWord!.id);
    }

    setMoles(current => {
      const newMoles = [...current];
      newMoles[idx] = { ...newMoles[idx], up: false, fx: isHit ? '💥' : '❌' };
      setTimeout(() => {
        setMoles(c => { const n = [...c]; n[idx] = { ...n[idx], fx: '' }; return n; });
      }, 400);
      return newMoles;
    });
  };

  return (
    <div className="flex w-full flex-col items-center">
      <div className="mb-2 flex w-full justify-between rounded-lg bg-gray-100 px-4 py-2 text-xl font-bold dark:bg-gray-800">
        <div className="flex items-center gap-1 text-blue-500"><Clock size={20}/> {timeLeft}s</div>
        <div className="flex items-center gap-1 text-green-500"><Star size={20}/> {score}</div>
      </div>
      
      <div className="mb-1 text-center text-sm text-gray-500">Target Meaning:</div>
      <div className="mb-6 flex min-h-[56px] w-full items-center justify-center px-4 text-center text-xl md:text-2xl font-bold text-blue-500">{targetWord?.meaning || 'Loading...'}</div>

      <div className="mx-auto grid w-full max-w-[320px] md:max-w-[480px] grid-cols-3 gap-4 md:gap-6 p-2">
        {moles.map((mole, i) => (
          <div key={i} className="relative h-20 md:h-28 overflow-hidden rounded-full border-4 border-[#3e2723] bg-[#5d4037] shadow-inner">
            <div 
              onClick={() => handleWhack(i, mole)}
              className={`absolute left-[10%] flex h-[75px] md:h-[105px] w-[80%] cursor-pointer items-center justify-center rounded-t-lg border-2 border-b-0 bg-white p-1 text-center text-sm md:text-base font-bold leading-tight text-gray-900 shadow-md transition-all duration-150 dark:bg-gray-800 dark:text-gray-100
                ${mole.up ? 'bottom-0' : '-bottom-24 md:-bottom-32'}
                ${mole.isTarget ? 'border-green-500' : 'border-orange-500'}
              `}
            >
              {mole.word}
            </div>
            {mole.fx && (
              <div className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2 text-3xl animate-bounce">
                {mole.fx}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
