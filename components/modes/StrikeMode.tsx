import { useEffect, useState } from 'react';
import { Word } from '@/lib/types';
import { useAppStore } from '@/lib/store';

export default function StrikeMode({ data, onNext }: { data: Word, onNext: () => void }) {
  const store = useAppStore();
  const maxMistakes = 5;
  const [guessed, setGuessed] = useState<Set<string>>(new Set());
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<{text: string, color: string} | null>(null);

  const wordText = data.word.toUpperCase();

  useEffect(() => {
    setGuessed(new Set());
    setMistakes(0);
    setFeedback(null);
  }, [data]);

  const handleKey = (char: string) => {
    if (feedback || guessed.has(char)) return;
    const newGuessed = new Set(guessed).add(char);
    setGuessed(newGuessed);

    let newMistakes = mistakes;
    if (!wordText.includes(char)) {
      newMistakes++;
      setMistakes(newMistakes);
    }

    let hasWon = true;
    for (const c of wordText) {
      if (c !== ' ' && c !== '-' && !newGuessed.has(c)) {
        hasWon = false;
        break;
      }
    }

    if (hasWon && newMistakes < maxMistakes) {
      store.updateStreak();
      setFeedback({ text: "Perfect!", color: "text-green-500" });
      store.increaseMastery(data.id);
      setTimeout(onNext, 1200);
    } else if (newMistakes >= maxMistakes) {
      store.updateStreak();
      setFeedback({ text: "Game Over!", color: "text-red-500" });
      store.markMistake(data.id);
    }
  };

  const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

  return (
    <div className="flex w-full max-w-md md:max-w-2xl flex-col items-center p-2">
      <div className="mb-2 text-center text-lg font-medium text-blue-500">{data.meaning}</div>
      <div className="mb-4 text-2xl tracking-widest text-red-500">
        {"❤️".repeat(Math.max(0, maxMistakes - mistakes))}
        {"🖤".repeat(mistakes)}
      </div>

      <div className="mb-6 flex flex-wrap justify-center font-mono text-3xl tracking-[0.2em]">
        {wordText.split('').map((char, i) => {
          if (char === ' ' || char === '-') return <span key={i} className="mx-2">{char}</span>;
          if (guessed.has(char) || mistakes >= maxMistakes) return <span key={i}>{char}</span>;
          return <span key={i}>_</span>;
        })}
      </div>

      <div className="flex max-w-[340px] md:max-w-lg flex-wrap justify-center gap-1 md:gap-2">
        {letters.split('').map(char => {
          const isGuessed = guessed.has(char);
          const isCorrect = isGuessed && wordText.includes(char);
          const isWrong = isGuessed && !wordText.includes(char);

          let btnClass = "bg-white text-gray-900 border-gray-300 dark:bg-gray-700 dark:text-gray-100 dark:border-gray-600";
          if (isCorrect) btnClass = "bg-green-500 text-white border-green-500 opacity-50";
          if (isWrong) btnClass = "bg-gray-200 text-gray-400 border-gray-200 opacity-30 dark:bg-gray-800 dark:border-gray-800";

          return (
            <button
              key={char}
              onClick={() => handleKey(char)}
              disabled={isGuessed || !!feedback}
              className={`flex h-10 w-8 md:h-12 md:w-10 lg:h-14 lg:w-12 items-center justify-center rounded border text-sm md:text-base font-bold shadow-sm active:scale-90 transition-all ${btnClass}`}
            >
              {char}
            </button>
          );
        })}
      </div>

      <div className={`mt-4 h-8 text-xl font-bold ${feedback?.color || ''}`}>
        {feedback?.text}
      </div>
    </div>
  );
}
