import { useEffect, useState } from 'react';
import { Word } from '@/lib/types';
import { useAppStore } from '@/lib/store';

export default function MatchMode({ onNext, activeList }: { onNext: () => void, activeList: Word[] }) {
  const store = useAppStore();
  const [tiles, setTiles] = useState<{ id: number, type: 'word'|'meaning', text: string, matched: boolean }[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [wrongIdxs, setWrongIdxs] = useState<number[]>([]);
  const [pairsLeft, setPairsLeft] = useState(0);
  const [feedback, setFeedback] = useState('');

  const initGame = () => {
    setFeedback('');
    setSelectedIdx(null);
    setWrongIdxs([]);
    
    let pool = [...activeList].sort(() => 0.5 - Math.random()).slice(0, 3);
    setPairsLeft(pool.length);
    
    let tilesData: any[] = [];
    pool.forEach(item => {
      tilesData.push({ id: item.id, type: 'word', text: item.word, matched: false });
      tilesData.push({ id: item.id, type: 'meaning', text: item.meaning, matched: false });
    });
    setTiles(tilesData.sort(() => 0.5 - Math.random()));
  };

  useEffect(() => {
    initGame();
  }, [activeList]);

  const handleSelect = (idx: number) => {
    if (tiles[idx].matched || selectedIdx === idx) return;
    store.updateStreak();
    
    if (selectedIdx === null) {
      setSelectedIdx(idx);
    } else {
      const first = tiles[selectedIdx];
      const second = tiles[idx];
      
      if (first.id === second.id && first.type !== second.type) {
        // Match!
        const newTiles = [...tiles];
        newTiles[selectedIdx].matched = true;
        newTiles[idx].matched = true;
        setTiles(newTiles);
        setSelectedIdx(null);
        
        let newPairs = pairsLeft - 1;
        setPairsLeft(newPairs);
        
        if (newPairs === 0) {
          setFeedback("Board Cleared!");
          setTimeout(() => initGame(), 1000);
        }
      } else {
        // Wrong
        setSelectedIdx(null);
        setWrongIdxs([selectedIdx, idx]);
        setTimeout(() => setWrongIdxs([]), 400);
      }
    }
  };

  return (
    <div className="flex w-full max-w-2xl md:max-w-4xl flex-col items-center p-4 mx-auto">
      <div className="mb-6 text-center text-gray-500 dark:text-gray-400">Tap matching pairs to clear the board</div>
      
      <div className="grid w-full grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 lg:gap-6">
        {tiles.map((t, idx) => {
          let bg = 'bg-white dark:bg-gray-800';
          let border = 'border-gray-200 dark:border-gray-600';
          let anim = '';
          
          if (t.matched) {
            return <div key={idx} className="pointer-events-none opacity-0 h-[80px]" />;
          }
          
          if (selectedIdx === idx) {
            bg = 'bg-blue-50 dark:bg-blue-900/20';
            border = 'border-blue-500';
          }
          if (wrongIdxs.includes(idx)) {
            bg = 'bg-red-50 dark:bg-red-900/20';
            border = 'border-red-500';
            anim = 'animate-pulse';
          }

          return (
            <div 
              key={idx}
              onClick={() => handleSelect(idx)}
              className={`flex min-h-[80px] cursor-pointer items-center justify-center rounded-lg border-2 p-4 text-center font-medium shadow-sm transition-all active:scale-95 text-gray-900 dark:text-gray-100 ${bg} ${border} ${anim}`}
            >
              {t.text}
            </div>
          );
        })}
      </div>
      
      <div className="mt-6 h-8 text-center text-xl font-bold text-blue-500">{feedback}</div>
    </div>
  );
}
