'use client';
import { useAppStore } from '@/lib/store';
import { Moon, Download, HardDriveDownload, AlertTriangle } from 'lucide-react';
import { useState } from 'react';

export function SettingsView() {
  const store = useAppStore();
  const [csvText, setCsvText] = useState('');

  const handleImport = () => {
    if (!csvText.trim()) return alert("Please paste CSV data");
    const lines = csvText.split('\\n');
    let count = 0;
    lines.forEach(line => {
      const parts = line.split(',').map(p => p.trim());
      if (parts.length >= 2) {
        store.addWord({
          folderId: store.activeFolderId,
          word: parts[0],
          pos: parts[1] || "",
          meaning: parts[2] || parts[1],
          context: parts[3] || ""
        });
        count++;
      }
    });
    setCsvText('');
    alert(`Imported ${count} words!`);
    store.setCurrentView('home');
  };

  const handleExport = () => {
    if (store.allWords.length === 0) return alert("No words to export.");
    let csvContent = "";
    store.allWords.forEach(w => {
      csvContent += `"${(w.word || '').replace(/"/g, '""')}","${(w.pos || '').replace(/"/g, '""')}","${(w.meaning || '').replace(/"/g, '""')}","${(w.context || '').replace(/"/g, '""')}"\\n`;
    });
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "vocat_backup.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReset = () => {
    if (confirm("Wipe all data? This cannot be undone.")) {
      store.resetAll();
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 p-4 md:p-6 lg:p-8">
      <h3 className="text-lg font-bold">App Settings</h3>
      
      <div className="flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <div className="flex items-center gap-2 font-medium">
          <Moon size={20} />
          <span>Dark Mode</span>
        </div>
        <label className="relative inline-flex cursor-pointer items-center">
          <input 
            type="checkbox" 
            className="peer sr-only" 
            checked={store.isDarkMode}
            onChange={(e) => store.setDarkMode(e.target.checked)}
          />
          <div className="peer h-6 w-11 rounded-full bg-gray-200 after:absolute after:left-[2px] after:top-[2px] after:h-5 after:w-5 after:rounded-full after:border after:border-gray-300 after:bg-white after:transition-all after:content-[''] peer-checked:bg-blue-500 peer-checked:after:translate-x-full peer-checked:after:border-white peer-focus:outline-none dark:border-gray-600 dark:bg-gray-700"></div>
        </label>
      </div>

      <h3 className="mt-4 text-lg font-bold">Data Sync & Backup</h3>
      <div className="rounded-xl border border-gray-200 bg-white p-4 shadow-sm dark:border-gray-700 dark:bg-gray-800">
        <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
          Sync operates via localStorage. Export to backup your data.
        </p>
        
        <p className="mb-2 text-xs font-bold text-blue-500">
          Import CSV Format:<br/>
          <code className="text-gray-800 dark:text-gray-200">Word, POS, Meaning, Context</code>
        </p>
        
        <textarea 
          className="mb-4 min-h-[100px] w-full rounded border border-gray-300 bg-gray-50 p-2 font-mono text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900"
          value={csvText}
          onChange={e => setCsvText(e.target.value)}
          placeholder="Paste CSV here..."
        />
        
        <button 
          onClick={handleImport}
          className="mb-4 flex w-full items-center justify-center gap-2 rounded bg-blue-500 py-3 font-medium text-white hover:bg-blue-600 active:scale-95"
        >
          <HardDriveDownload size={20} />
          Import Data
        </button>
        
        <hr className="my-4 border-gray-200 dark:border-gray-700" />
        
        <button 
          onClick={handleExport}
          className="mb-4 flex w-full items-center justify-center gap-2 rounded bg-green-500 py-3 font-medium text-white hover:bg-green-600 active:scale-95"
        >
          <Download size={20} />
          Export to CSV
        </button>
        
        <button 
          onClick={handleReset}
          className="flex w-full items-center justify-center gap-2 rounded border border-red-500 py-3 font-medium text-red-500 hover:bg-red-50 active:scale-95 dark:hover:bg-red-900/20"
        >
          <AlertTriangle size={20} />
          Wipe Database
        </button>
      </div>
    </div>
  );
}
