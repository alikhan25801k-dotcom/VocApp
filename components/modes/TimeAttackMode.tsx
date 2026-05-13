import { useEffect, useState, useRef } from 'react';
import { Word } from '@/lib/types';
import { useAppStore } from '@/lib/store';
import { Clock, Star, Check, X } from 'lucide-react';

export default function TimeAttackMode({ activeList, allWords, onGameOver }: { activeList: Word[], allWords: Word[], onGameOver: (score: number) => void }) {
  const store = useAppStore();
  const [timeLeft, setTimeLeft] = useState(60);
  const [score, setScore] = useState(0);
  const [currentData, setCurrentData] = useState<Word | null>(null);
  const [isTrue, setIsTrue] = useState(true);
  const [displayedMeaning, setDisplayedMeaning] = useState('');
  
  const timerRef = useRef<any>(null);
  const scoreRef = useRef(0);
  const timeRef = useRef(60);

  const generateQ = () => {
    if (activeList.length === 0) return;
    const wrd = activeList[Math.floor(Math.random() * activeList.length)];
    setCurrentData(wrd);
    
    const truth = Math.random() > 0.5;
    if (truth || allWords.length <= 1) {
      setIsTrue(true);
      setDisplayedMeaning(wrd.meaning);
    } else {
      setIsTrue(false);
      let others = allWords.filter(w => w.id !== wrd.id);
      let rand = others[Math.floor(Math.random() * others.length)];
      setDisplayedMeaning(rand.meaning);
    }
  };

  useEffect(() => {
    setTimeLeft(60);
    setScore(0);
    scoreRef.current = 0;
    timeRef.current = 60;
    generateQ();
    
    timerRef.current = setInterval(() => {
      timeRef.current -= 1;
      setTimeLeft(timeRef.current);
      if (timeRef.current <= 0) {
        clearInterval(timerRef.current);
        onGameOver(scoreRef.current);
      }
    }, 1000);
    
    return () => clearInterval(timerRef.current);
  }, [activeList]);

  const handleSelect = (userChoice: boolean) => {
    store.updateStreak();
    if (userChoice === isTrue) {
      scoreRef.current += 10;
      setScore(scoreRef.current);
      store.increaseMastery(currentData!.id);
    } else {
      timeRef.current = Math.max(0, timeRef.current - 3);
      setTimeLeft(timeRef.current);
      store.markMistake(currentData!.id);
    }
    generateQ();
  };

  if (!currentData) return null;

  return (
    <div className="flex h-full w-full max-w-2xl md:max-w-3xl flex-col items-center">
      <div className="mb-4 flex w-full justify-between rounded-lg bg-gray-100 px-4 py-3 text-2xl font-bold dark:bg-gray-800">
        <div className={`flex items-center gap-2 ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-blue-500'}`}>
          <Clock size={24}/> {timeLeft}s
        </div>
        <div className="flex items-center gap-2 text-green-500"><Star size={24}/> {score}</div>
      </div>
      
      <div className="mt-8 text-4xl font-bold">{currentData.word}</div>
      <div className="my-2 text-sm text-gray-400">means</div>
      <div className="mb-8 text-3xl font-medium text-blue-500">{displayedMeaning}</div>

      <div className="mt-auto flex w-full gap-4 pb-4">
        <button 
          onClick={() => handleSelect(false)}
          className="flex flex-1 items-center justify-center rounded-xl border-b-4 border-red-700 bg-red-500 py-6 text-white active:scale-95 active:border-b-0 active:translate-y-1"
        >
          <X size={40} />
        </button>
        <button 
          onClick={() => handleSelect(true)}
          className="flex flex-1 items-center justify-center rounded-xl border-b-4 border-green-700 bg-green-500 py-6 text-white active:scale-95 active:border-b-0 active:translate-y-1"
        >
          <Check size={40} />
        </button>
      </div>
    </div>
  );
}
