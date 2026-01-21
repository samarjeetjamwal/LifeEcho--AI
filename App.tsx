
import React, { useState, useEffect } from 'react';
import { JournalEntry, Theme } from './types.ts';
import { generateReflection } from './services/geminiService.ts';
import Button from './components/Button.tsx';

// Icons as Simple SVG components for portability
const SunIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/></svg>
);

const MoonIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>
);

const TrashIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"/><line x1="10" x2="10" y1="11" y2="17"/><line x1="14" x2="14" y1="11" y2="17"/></svg>
);

const DownloadIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg>
);

const App: React.FC = () => {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  const [currentText, setCurrentText] = useState('');
  const [theme, setTheme] = useState<Theme>(Theme.LIGHT);
  const [isReflecting, setIsReflecting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  // Initialize theme and entries
  useEffect(() => {
    const savedEntries = localStorage.getItem('lifeecho_entries');
    if (savedEntries) {
      setEntries(JSON.parse(savedEntries));
    }

    const savedTheme = localStorage.getItem('lifeecho_theme') as Theme;
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    
    const initialTheme = savedTheme || (systemPrefersDark ? Theme.DARK : Theme.LIGHT);
    setTheme(initialTheme);
    document.documentElement.classList.toggle('dark', initialTheme === Theme.DARK);

    const handleStatusChange = () => setIsOnline(navigator.onLine);
    window.addEventListener('online', handleStatusChange);
    window.addEventListener('offline', handleStatusChange);
    return () => {
      window.removeEventListener('online', handleStatusChange);
      window.removeEventListener('offline', handleStatusChange);
    };
  }, []);

  const toggleTheme = () => {
    const newTheme = theme === Theme.LIGHT ? Theme.DARK : Theme.LIGHT;
    setTheme(newTheme);
    localStorage.setItem('lifeecho_theme', newTheme);
    document.documentElement.classList.toggle('dark', newTheme === Theme.DARK);
  };

  const saveEntry = async () => {
    if (!currentText.trim()) return;
    
    setIsReflecting(true);
    setError(null);

    try {
      let reflection;
      if (isOnline) {
        reflection = await generateReflection(currentText);
      } else {
        throw new Error("Offline: Saved without reflection.");
      }
      
      const newEntry: JournalEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        content: currentText,
        reflection
      };

      const updatedEntries = [newEntry, ...entries];
      setEntries(updatedEntries);
      localStorage.setItem('lifeecho_entries', JSON.stringify(updatedEntries));
      setCurrentText('');
    } catch (err: any) {
      console.error(err);
      const isOfflineErr = !isOnline;
      setError(isOfflineErr ? "You're offline. Entry saved locally without AI reflection." : "Failed to generate reflection. Entry saved locally.");
      
      const newEntry: JournalEntry = {
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        content: currentText,
      };

      const updatedEntries = [newEntry, ...entries];
      setEntries(updatedEntries);
      localStorage.setItem('lifeecho_entries', JSON.stringify(updatedEntries));
      setCurrentText('');
    } finally {
      setIsReflecting(false);
    }
  };

  const deleteEntry = (id: string) => {
    if (!window.confirm('Delete this memory forever?')) return;
    const updated = entries.filter(e => e.id !== id);
    setEntries(updated);
    localStorage.setItem('lifeecho_entries', JSON.stringify(updated));
  };

  const exportData = () => {
    const dataStr = JSON.stringify(entries, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `lifeecho-journal-${new Date().toISOString().split('T')[0]}.json`;
    link.click();
  };

  return (
    <div className="min-h-screen py-8 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
      <header className="flex justify-between items-center mb-12">
        <div>
          <h1 className="text-3xl font-light serif italic text-indigo-600 dark:text-indigo-400">LifeEcho</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 flex items-center gap-2">
            Your private legacy, captured in time.
            {!isOnline && <span className="inline-block w-2 h-2 rounded-full bg-amber-500 animate-pulse" title="Offline mode"></span>}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={exportData} title="Export data">
            <DownloadIcon />
          </Button>
          <button 
            onClick={toggleTheme}
            className="p-2 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 transition-colors"
          >
            {theme === Theme.LIGHT ? <MoonIcon /> : <SunIcon />}
          </button>
        </div>
      </header>

      <main className="space-y-12">
        {/* Editor Section */}
        <section className="bg-white dark:bg-slate-900 rounded-2xl shadow-xl shadow-slate-200/50 dark:shadow-none p-6 border border-slate-100 dark:border-slate-800 transition-all">
          <label className="block text-sm font-medium text-slate-500 dark:text-slate-400 mb-4">
            How are you really doing today?
          </label>
          <textarea
            value={currentText}
            onChange={(e) => setCurrentText(e.target.value)}
            placeholder="Write freely... what did you learn? what made you smile? what was hard?"
            className="w-full h-48 p-4 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none text-lg serif leading-relaxed"
          />
          <div className="mt-4 flex flex-col sm:flex-row justify-between items-center gap-4">
            <div className="text-xs text-slate-400 italic">
              ✨ Your data stays in your browser. AI reflections require internet.
            </div>
            <Button 
              onClick={saveEntry} 
              isLoading={isReflecting}
              disabled={!currentText.trim()}
              className="w-full sm:w-auto"
            >
              {isReflecting ? 'Reflecting...' : (isOnline ? 'Save & Reflect' : 'Save Offline')}
            </Button>
          </div>
          {error && <p className="mt-3 text-sm text-red-500 text-center">{error}</p>}
        </section>

        {/* Timeline Section */}
        <section className="space-y-8">
          <h2 className="text-xl font-medium flex items-center gap-2">
            <span className="w-8 h-px bg-slate-300 dark:bg-slate-700"></span>
            Past Echoes
            <span className="flex-1 h-px bg-slate-300 dark:bg-slate-700"></span>
          </h2>

          {entries.length === 0 ? (
            <div className="text-center py-20 bg-slate-50/50 dark:bg-slate-900/30 rounded-3xl border border-dashed border-slate-200 dark:border-slate-800">
              <p className="text-slate-400 italic">Your story begins with the first word.</p>
            </div>
          ) : (
            <div className="space-y-6">
              {entries.map((entry) => (
                <EntryCard key={entry.id} entry={entry} onDelete={() => deleteEntry(entry.id)} />
              ))}
            </div>
          )}
        </section>
      </main>

      <footer className="mt-20 text-center text-xs text-slate-400 pb-10">
        <p>Your memories are stored locally. Privacy first.</p>
        <p className="mt-2">LifeEcho AI powered by Gemini 2.5/3.0</p>
      </footer>
    </div>
  );
};

const EntryCard: React.FC<{ entry: JournalEntry; onDelete: () => void }> = ({ entry, onDelete }) => {
  const [isOpen, setIsOpen] = useState(false);
  const date = new Date(entry.date).toLocaleDateString(undefined, { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  return (
    <article className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden transition-all hover:shadow-md">
      <div 
        className="p-5 cursor-pointer flex justify-between items-center group"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div>
          <time className="text-xs font-medium text-indigo-500 dark:text-indigo-400 uppercase tracking-wider">{date}</time>
          <p className="text-slate-600 dark:text-slate-300 line-clamp-1 mt-1 font-light pr-4">
            {entry.content}
          </p>
        </div>
        <div className="flex items-center gap-2">
           <button 
            onClick={(e) => { e.stopPropagation(); onDelete(); }}
            className="p-2 text-slate-300 hover:text-red-500 dark:text-slate-600 dark:hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100"
          >
            <TrashIcon />
          </button>
          <div className={`transform transition-transform duration-300 text-slate-400 ${isOpen ? 'rotate-180' : ''}`}>
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </div>
        </div>
      </div>

      {isOpen && (
        <div className="px-5 pb-6 border-t border-slate-50 dark:border-slate-800/50 animate-in slide-in-from-top-2 duration-300">
          <div className="py-6 whitespace-pre-wrap serif text-lg leading-relaxed text-slate-800 dark:text-slate-200 italic">
            {entry.content}
          </div>

          {entry.reflection && (
            <div className="mt-6 bg-indigo-50/50 dark:bg-indigo-900/10 rounded-2xl p-6 border border-indigo-100/50 dark:border-indigo-900/30">
              <h4 className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-[0.2em] mb-4">Deep Reflections</h4>
              
              <div className="space-y-6">
                <div>
                  <h5 className="text-sm font-semibold mb-1 text-slate-700 dark:text-slate-300">The Essence</h5>
                  <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{entry.reflection.summary}</p>
                </div>

                <div>
                  <h5 className="text-sm font-semibold mb-2 text-slate-700 dark:text-slate-300">Wisdom Gathered</h5>
                  <ul className="space-y-2">
                    {entry.reflection.lessons.map((lesson, idx) => (
                      <li key={idx} className="text-sm text-slate-600 dark:text-slate-400 flex gap-2">
                        <span className="text-indigo-400">•</span> {lesson}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 bg-white/60 dark:bg-slate-900/60 rounded-xl border border-white/50 dark:border-slate-800/50">
                  <h5 className="text-xs font-bold text-slate-400 uppercase mb-2">Message to your younger self</h5>
                  <p className="text-sm italic text-slate-600 dark:text-slate-300 leading-relaxed font-light">"{entry.reflection.messageToYoungerSelf}"</p>
                </div>

                <div className="text-center pt-2">
                  <p className="text-xs text-indigo-500/80 font-medium">💡 Perspective: {entry.reflection.gratitudePrompt}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </article>
  );
};

export default App;
