import { useEffect, useState } from 'react';
import { Word } from '@/lib/types';
import { useAppStore } from '@/lib/store';

// 1. Flashcard / Blinker
export default function FlashcardMode({ data, isBlinker, onNext }: { data: Word, isBlinker?: boolean, onNext?: () => void }) {
  const [showMeaning, setShowMeaning] = useState(isBlinker || false);

  useEffect(() => {
    setShowMeaning(isBlinker || false);
    if (isBlinker) {
      const u = new SpeechSynthesisUtterance(data.word);
      u.lang = 'en-US';
      window.speechSynthesis.speak(u);
      const timer = setTimeout(() => {
        if (onNext) onNext();
      }, 3000);
      return () => { clearTimeout(timer); window.speechSynthesis.cancel(); };
    }
  }, [data, isBlinker, onNext]);

  return (
    <div className="flex h-full w-full flex-col items-center justify-center p-4 cursor-pointer" onClick={() => !isBlinker && setShowMeaning(!showMeaning)}>
      <div className="mb-4 text-4xl font-bold">{data.word}</div>
      <div className="min-h-[100px] flex w-full flex-col items-center">
        {showMeaning ? (
          <>
            <div className="mb-2 text-2xl text-blue-500">{data.meaning}</div>
            <div className="text-center italic text-gray-500 dark:text-gray-400">{data.context}</div>
          </>
        ) : (
          <div className="mt-auto text-sm text-gray-400">Tap anywhere to reveal</div>
        )}
      </div>
    </div>
  );
}
