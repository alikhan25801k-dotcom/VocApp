import { useEffect, useState, useRef } from 'react';
import { Word } from '@/lib/types';
import { useAppStore } from '@/lib/store';
import { Volume2 } from 'lucide-react';

export default function DictationMode({ data, speak, onNext }: { data: Word, speak: () => void, onNext: () => void }) {
  const store = useAppStore();
  const [input, setInput] = useState('');
  const [feedback, setFeedback] = useState<{text: string, color: string} | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setInput('');
    setFeedback(null);
    speak();
    setTimeout(() => { if(inputRef.current) inputRef.current.focus(); }, 100);
  }, [data, speak]);

  const check = () => {
    if (feedback) { onNext(); return; }
    store.updateStreak();
    if (input.trim().toLowerCase() === data.word.toLowerCase()) {
      setFeedback({ text: "Correct!", color: "text-green-500" });
      store.increaseMastery(data.id);
      setTimeout(onNext, 1000);
    } else {
      setFeedback({ text: `Wrong: ${data.word}`, color: "text-red-500" });
      store.markMistake(data.id);
    }
  };

  return (
    <div className="flex w-full max-w-sm md:max-w-xl flex-col items-center p-4">
      <button 
        onClick={speak}
        className="mb-8 flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-blue-500 transition-colors hover:bg-blue-200 dark:bg-blue-900/30 dark:hover:bg-blue-900/50"
      >
        <Volume2 size={40} />
      </button>

      <input 
        ref={inputRef}
        type="text"
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && check()}
        className="mb-4 w-full rounded-lg border border-gray-300 bg-gray-50 p-4 text-center text-xl outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800"
        placeholder="Type what you hear..."
        autoComplete="off"
      />

      <div className={`h-8 text-lg font-bold ${feedback?.color || ''}`}>
        {feedback?.text}
      </div>

      <button onClick={check} className="mt-4 rounded-lg bg-blue-500 px-8 py-3 font-bold text-white shadow-sm hover:bg-blue-600 active:scale-95">
        {feedback ? "Next" : "Check"}
      </button>
    </div>
  );
}
