import Link from 'next/link';
import { getAttendedConcerts } from '@/lib/setlist';
import { getConcertsFromLocalDB } from '@/lib/db';
import ConcertList from '@/components/ConcertList';
import { ThemeToggle } from '@/components/ThemeToggle';

export default async function Home() {
  const username = process.env.SETLISTFM_USERNAME;
  let initialConcerts: any[] = [];
  let source: 'local' | 'api' | 'empty' = 'api';
  let error: string | null = null;

  if (username) {
    try {
      // 1. Try Local DB first
      const localData = await getConcertsFromLocalDB();

      if (localData.length > 0) {
        initialConcerts = localData;
        source = 'local';
      } else {
        // 2. Fallback to API (Page 1) to show *something* and prompt sync
        const data = await getAttendedConcerts(username);
        initialConcerts = data.setlist || [];
        source = 'empty'; // 'empty' means local DB is empty, prompting sync
      }
    } catch (e) {
      error = e instanceof Error ? e.message : 'Unknown error occurred';
    }
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#050505] text-neutral-900 dark:text-neutral-200 font-sans selection:bg-indigo-500/20 pb-32 transition-colors duration-300">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-100 via-white to-white dark:from-neutral-900 dark:via-[#050505] dark:to-[#050505] -z-10" />

      <header className="sticky top-0 z-50 border-b border-gray-200 dark:border-white/5 bg-white/80 dark:bg-[#050505]/80 backdrop-blur-xl transition-colors duration-300">
        <div className="max-w-4xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative flex items-center justify-center w-10 h-10 bg-black dark:bg-white rounded-xl shadow-lg shadow-black/5 dark:shadow-white/10 transition-colors">
               <svg className="w-5 h-5 text-white dark:text-black" fill="currentColor" viewBox="0 0 24 24">
                 <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>
               </svg>
            </div>
            <div>
              <h1 className="font-bold text-neutral-900 dark:text-white text-lg leading-tight tracking-tight transition-colors">ConcertLog</h1>
              <p className="text-[10px] font-medium text-neutral-500 uppercase tracking-wider">My History</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link href="/stats" className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-100 dark:bg-white/5 hover:bg-gray-200 dark:hover:bg-white/10 text-xs font-medium text-neutral-600 dark:text-neutral-300 transition-colors border border-gray-200 dark:border-white/5">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
              </svg>
              Stats
            </Link>
            {username && (
              <a
                href={`https://www.setlist.fm/user/${username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs font-medium text-neutral-500 hover:text-neutral-900 dark:hover:text-white transition-colors hidden sm:inline-block"
              >
                @{username}
              </a>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 pt-12">
        {!username ? (
          <div className="flex flex-col items-center justify-center py-20 text-center border border-dashed border-neutral-300 dark:border-neutral-800 rounded-3xl bg-gray-50 dark:bg-neutral-900/20">
             <h2 className="text-2xl font-bold text-neutral-900 dark:text-white mb-2">Welcome to ConcertLog</h2>
             <p className="text-neutral-600 dark:text-neutral-400 text-sm mb-6">Configure your username to get started</p>
             <div className="bg-white dark:bg-neutral-950 border border-gray-200 dark:border-neutral-800 px-4 py-3 rounded-lg font-mono text-xs text-neutral-600 dark:text-neutral-300">
               SETLISTFM_USERNAME="..."
             </div>
          </div>
        ) : error ? (
          <div className="rounded-xl bg-red-50 border border-red-200 dark:bg-red-500/10 dark:border-red-500/20 p-6 text-red-600 dark:text-red-400">
            Error: {error}
          </div>
        ) : (
          <ConcertList
            initialConcerts={initialConcerts}
            source={source}
          />
        )}
      </main>
    </div>
  );
}
