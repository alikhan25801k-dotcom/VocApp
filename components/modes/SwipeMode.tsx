import { useEffect, useState } from 'react';
import { Word } from '@/lib/types';
import { useAppStore } from '@/lib/store';
import { motion, useMotionValue, useTransform, animate } from 'motion/react';
import { Check, X } from 'lucide-react';

export default function SwipeMode({ activeList }: { activeList: Word[] }) {
  const store = useAppStore();
  const [list, setList] = useState<Word[]>([]);
  const [index, setIndex] = useState(0);
  const [showMeaning, setShowMeaning] = useState(false);

  useEffect(() => {
    setList([...activeList].sort(() => 0.5 - Math.random()));
    setIndex(0);
  }, [activeList]);

  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-15, 15]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);

  const nopeOpacity = useTransform(x, [-100, 0], [1, 0]);
  const yepOpacity = useTransform(x, [0, 100], [0, 1]);

  if (list.length === 0) return null;
  const data = list[index];

  const handleDragEnd = (e: any, info: any) => {
    if (info.offset.x > 100) {
      processSwipe(true);
    } else if (info.offset.x < -100) {
      processSwipe(false);
    }
  };

  const processSwipe = async (isYes: boolean) => {
    store.updateStreak();
    if (isYes) {
      store.unmarkMistake(data.id);
      store.increaseMastery(data.id);
      await animate(x, 300, { duration: 0.2 });
    } else {
      store.markMistake(data.id);
      await animate(x, -300, { duration: 0.2 });
    }
    
    setIndex((index + 1) % list.length);
    setShowMeaning(false);
    x.set(0);
  };

  return (
    <div className="flex h-full w-full max-w-lg md:max-w-xl flex-col items-center justify-start p-4">
      <div className="absolute top-4 text-center text-sm text-gray-500 dark:text-gray-400">
        {index + 1} / {list.length}
      </div>
      <div className="mb-4 text-sm font-medium text-gray-500 dark:text-gray-400 mt-2">
        Swipe Right if known, Left if forgotten
      </div>

      <div className="relative flex h-[350px] w-full items-center justify-center overflow-hidden">
        {/* Background Card */}
        <div className="absolute h-[320px] w-[280px] scale-95 rounded-2xl border border-gray-200 bg-white opacity-50 shadow-sm translate-y-3 dark:border-gray-700 dark:bg-gray-800" />
        
        <motion.div 
          className="absolute z-10 flex h-[320px] w-[280px] cursor-grab flex-col items-center justify-center rounded-2xl border border-gray-200 bg-white p-6 text-center shadow-lg active:cursor-grabbing dark:border-gray-700 dark:bg-gray-800"
          style={{ x, rotate, opacity }}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          onDragEnd={handleDragEnd}
          onClick={() => {
            if (x.get() > -10 && x.get() < 10) setShowMeaning(!showMeaning);
          }}
        >
          <motion.div className="absolute right-4 top-4 rounded-lg border-4 border-red-500 px-3 py-1 text-2xl font-bold text-red-500 rotate-12" style={{ opacity: nopeOpacity }}>
            NOPE
          </motion.div>
          <motion.div className="absolute left-4 top-4 rounded-lg border-4 border-green-500 px-3 py-1 text-2xl font-bold text-green-500 -rotate-12" style={{ opacity: yepOpacity }}>
            KNOW IT
          </motion.div>

          <div className="text-4xl font-bold">{data.word}</div>
          
          {showMeaning ? (
            <div className="mt-4 flex flex-col items-center animate-in fade-in">
              <div className="text-2xl text-blue-500">{data.meaning}</div>
              <div className="mt-2 text-sm italic text-gray-500 dark:text-gray-400">{data.context}</div>
            </div>
          ) : (
            <div className="mt-auto text-xs text-gray-400">Tap to reveal</div>
          )}
        </motion.div>
      </div>

      <div className="mt-6 flex w-full justify-center gap-8">
        <button 
          onClick={() => processSwipe(false)}
          className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-red-500 bg-white text-red-500 shadow-md transition-transform active:scale-90 dark:bg-gray-800"
        >
          <X size={32} />
        </button>
        <button 
          onClick={() => processSwipe(true)}
          className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-green-500 bg-white text-green-500 shadow-md transition-transform active:scale-90 dark:bg-gray-800"
        >
          <Check size={32} />
        </button>
      </div>
    </div>
  );
}
