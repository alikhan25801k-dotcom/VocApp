'use client';
import { useAppStore } from '@/lib/store';
import { Search, PencilLine } from 'lucide-react';
import { useState } from 'react';

export function WordlistView() {
  const store = useAppStore();
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<number | null>(null);
  
  const [editWord, setEditWord] = useState('');
  const [editMeaning, setEditMeaning] = useState('');
  const [editContext, setEditContext] = useState('');

  let displayWords = store.isReviewMode 
    ? store.allWords.filter(w => store.mistakeIds.includes(w.id))
    : store.allWords.filter(w => w.folderId === store.activeFolderId);

  if (search) {
    displayWords = displayWords.filter(w => 
      w.word.toLowerCase().includes(search.toLowerCase()) || 
      w.meaning.toLowerCase().includes(search.toLowerCase())
    );
  }

  const openEdit = (word: any) => {
    setEditingId(word.id);
    setEditWord(word.word);
    setEditMeaning(word.meaning);
    setEditContext(word.context);
  };

  const handleSave = () => {
    if (editingId) {
      store.updateWord({
        ...store.allWords.find(w => w.id === editingId)!,
        word: editWord,
        meaning: editMeaning,
        context: editContext
      });
      setEditingId(null);
    }
  };

  const handleDelete = () => {
    if (editingId && confirm("Are you sure?")) {
      store.deleteWord(editingId);
      setEditingId(null);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col p-4 pb-20 md:p-6 lg:p-8">
      <div className="sticky top-0 z-10 bg-gray-100 pb-4 pt-2 dark:bg-[#121212]">
        <div className="relative">
          <Search size={20} className="absolute left-3 top-3.5 text-gray-400" />
          <input 
            type="text" 
            placeholder="Search dictionary..." 
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-white p-3 pl-10 outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800"
          />
        </div>
      </div>

      <div className="flex flex-col gap-2">
        {displayWords.length === 0 ? (
          <div className="p-8 text-center opacity-50">No words found.</div>
        ) : (
          displayWords.map(w => (
            <div 
              key={w.id}
              onClick={() => openEdit(w)}
              className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-200 bg-white p-4 shadow-sm hover:border-blue-300 dark:border-gray-700 dark:bg-gray-800 dark:hover:border-blue-700"
            >
              <div>
                <div className="text-lg font-bold">{w.word}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">{w.meaning}</div>
                <div className="mt-2 flex gap-1">
                  {[0, 1, 2].map(i => (
                    <div 
                      key={i} 
                      className={`h-2 w-2 rounded-full ${i < w.mastery ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-600'}`} 
                    />
                  ))}
                </div>
              </div>
              <PencilLine size={24} className="text-gray-400" />
            </div>
          ))
        )}
      </div>

      {editingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-sm overflow-y-auto rounded-xl bg-white p-6 shadow-2xl dark:bg-gray-900">
             <h3 className="mb-4 text-lg font-bold">Edit Word</h3>
             
             <label className="mb-1 block text-sm text-gray-500 dark:text-gray-400">Word</label>
             <input value={editWord} onChange={e => setEditWord(e.target.value)} className="mb-3 w-full rounded-lg border border-gray-300 bg-white p-2 outline-none dark:border-gray-700 dark:bg-gray-800" />
             
             <label className="mb-1 block text-sm text-gray-500 dark:text-gray-400">Meaning</label>
             <input value={editMeaning} onChange={e => setEditMeaning(e.target.value)} className="mb-3 w-full rounded-lg border border-gray-300 bg-white p-2 outline-none dark:border-gray-700 dark:bg-gray-800" />
             
             <label className="mb-1 block text-sm text-gray-500 dark:text-gray-400">Context Sentence</label>
             <textarea value={editContext} onChange={e => setEditContext(e.target.value)} className="mb-4 h-20 w-full resize-none rounded-lg border border-gray-300 bg-white p-2 outline-none dark:border-gray-700 dark:bg-gray-800" />
             
             <div className="flex items-center justify-between mt-2">
                 <button onClick={handleDelete} className="rounded-lg bg-red-100 px-3 py-2 text-sm font-medium text-red-500 dark:bg-red-900/30">Delete</button>
                 <div className="flex gap-2">
                     <button onClick={() => setEditingId(null)} className="rounded-lg px-4 py-2 text-sm font-medium text-gray-600 dark:text-gray-300">Cancel</button>
                     <button onClick={handleSave} className="rounded-lg bg-blue-500 px-4 py-2 text-sm font-medium text-white hover:bg-blue-600">Save</button>
                 </div>
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
