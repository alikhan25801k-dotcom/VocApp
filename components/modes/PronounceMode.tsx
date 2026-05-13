import { useEffect, useState, useRef } from 'react';
import { Word } from '@/lib/types';
import { useAppStore } from '@/lib/store';
import { Mic } from 'lucide-react';

export default function PronounceMode({ data, onNext }: { data: Word, onNext: () => void }) {
  const store = useAppStore();
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('Tap mic to speak');
  const [feedback, setFeedback] = useState<{text: string, color: string} | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    setTranscript('Tap mic to speak');
    setFeedback(null);
    setIsRecording(false);
    return () => {
      if (recognitionRef.current && isRecording) {
        recognitionRef.current.stop();
      }
    };
  }, [data]);

  const toggleRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
      return;
    }

    const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRec) {
      alert("Your browser doesn't support Speech Recognition.");
      return;
    }

    const recognition = new SpeechRec();
    recognitionRef.current = recognition;
    recognition.lang = 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setIsRecording(true);
      setTranscript('Listening...');
    };

    recognition.onresult = (event: any) => {
      const trans = event.results[0][0].transcript;
      setTranscript(`You said: "${trans}"`);
      checkPronunciation(trans);
    };

    recognition.onerror = (event: any) => {
      setTranscript(`Error: ${event.error}`);
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
  };

  const checkPronunciation = (spoken: string) => {
    store.updateStreak();
    const cleanSpoken = spoken.replace(/[\\.,\\/#!$%\\^&\\*;:{}=\\-_`~()]/g,"").trim().toLowerCase();
    const target = data.word.toLowerCase();
    
    if (cleanSpoken === target || cleanSpoken.includes(target)) {
      setFeedback({ text: "Excellent!", color: "text-green-500" });
      store.increaseMastery(data.id);
      setTimeout(onNext, 1200);
    } else {
      setFeedback({ text: "Try again!", color: "text-red-500" });
      store.markMistake(data.id);
    }
  };

  return (
    <div className="flex w-full max-w-sm md:max-w-xl flex-col items-center p-4">
      <div className="mb-2 text-center text-4xl font-bold">{data.word}</div>
      <div className="mb-8 text-center text-sm font-medium text-gray-500 dark:text-gray-400">{data.meaning}</div>
      
      <button 
        onClick={toggleRecording}
        className={`mb-4 flex h-24 w-24 items-center justify-center rounded-full shadow-lg transition-all ${isRecording ? 'animate-pulse bg-red-500 text-white' : 'bg-white text-gray-800 dark:bg-gray-700 dark:text-white'}`}
      >
        <Mic size={48} />
      </button>
      
      <div className="mb-2 min-h-[30px] text-lg font-medium italic text-gray-500 dark:text-gray-400">
        {transcript}
      </div>
      
      <div className={`h-8 text-lg font-bold ${feedback?.color || ''}`}>
        {feedback?.text}
      </div>
    </div>
  );
}
