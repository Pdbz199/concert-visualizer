import Link from 'next/link';
import { getConcertStats } from '@/app/actions';
import { ThemeToggle } from '@/components/ThemeToggle';

export default async function StatsPage() {
  const stats = await getConcertStats();
  const username = process.env.SETLISTFM_USERNAME;

  return (
    <div className="min-h-screen bg-white dark:bg-[#050505] text-neutral-900 dark:text-neutral-200 font-sans selection:bg-indigo-500/20 pb-32 transition-colors duration-300">
      <div className="fixed inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-gray-100 via-white to-white dark:from-neutral-900 dark:via-[#050505] dark:to-[#050505] -z-10" />

      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-gray-200 dark:border-white/5 bg-white/80 dark:bg-[#050505]/80 backdrop-blur-xl transition-colors duration-300">
        <div className="max-w-4xl mx-auto px-6 h-20 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="relative flex items-center justify-center w-10 h-10 bg-black dark:bg-white rounded-xl shadow-lg shadow-black/5 dark:shadow-white/10 transition-colors group-hover:scale-105">
               <svg className="w-5 h-5 text-white dark:text-black" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
               </svg>
            </div>
            <div>
              <h1 className="font-bold text-neutral-900 dark:text-white text-lg leading-tight tracking-tight transition-colors">Back to Log</h1>
              <p className="text-[10px] font-medium text-neutral-500 uppercase tracking-wider">Stats</p>
            </div>
          </Link>

          <div className="flex items-center gap-4">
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
        {!stats ? (
          <div className="flex flex-col items-center justify-center py-32 text-center">
            <h2 className="text-xl font-bold text-neutral-900 dark:text-white mb-2">No Data Available</h2>
            <p className="text-neutral-500 dark:text-neutral-400">Sync your history on the home page to see stats.</p>
            <Link href="/" className="mt-6 px-6 py-2 bg-indigo-600 text-white rounded-full font-medium hover:bg-indigo-500 transition-colors">
              Go Home
            </Link>
          </div>
        ) : (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">

            {/* Hero Stats */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-gray-50 dark:bg-neutral-900/40 border border-gray-200 dark:border-white/10 rounded-3xl p-8 flex flex-col items-center justify-center text-center shadow-sm dark:shadow-none transition-colors">
                <div className="text-5xl font-black text-indigo-600 dark:text-indigo-400 mb-2 tracking-tighter">
                  {stats.totalShows}
                </div>
                <div className="text-sm font-bold text-neutral-500 uppercase tracking-widest">Total Shows</div>
              </div>

              <div className="bg-gray-50 dark:bg-neutral-900/40 border border-gray-200 dark:border-white/10 rounded-3xl p-8 flex flex-col items-center justify-center text-center shadow-sm dark:shadow-none transition-colors">
                <div className="text-5xl font-black text-purple-600 dark:text-purple-400 mb-2 tracking-tighter">
                  {stats.uniqueArtistsCount}
                </div>
                <div className="text-sm font-bold text-neutral-500 uppercase tracking-widest">Unique Artists</div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Top Artists */}
              <div className="bg-white dark:bg-neutral-900/20 border border-gray-200 dark:border-white/5 rounded-3xl p-8 transition-colors">
                <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-6 flex items-center gap-2">
                  <svg className="w-5 h-5 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                  </svg>
                  Top Artists
                </h3>
                <div className="space-y-4">
                  {stats.topArtists.map((artist, i) => (
                    <div key={artist.name} className="flex items-center justify-between group">
                      <div className="flex items-center gap-4">
                        <span className="font-mono text-neutral-400 dark:text-neutral-600 w-4 text-right">{i + 1}</span>
                        <span className="font-medium text-neutral-800 dark:text-neutral-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{artist.name}</span>
                      </div>
                      <span className="text-sm font-bold text-neutral-400 bg-gray-100 dark:bg-white/5 px-2 py-1 rounded-lg min-w-[2.5rem] text-center">
                        {artist.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Top Venues */}
              <div className="bg-white dark:bg-neutral-900/20 border border-gray-200 dark:border-white/5 rounded-3xl p-8 transition-colors">
                <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-6 flex items-center gap-2">
                  <svg className="w-5 h-5 text-pink-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  Top Venues
                </h3>
                <div className="space-y-4">
                  {stats.topVenues.map((venue, i) => (
                    <div key={venue.name} className="flex items-center justify-between group">
                      <div className="flex items-center gap-4 max-w-[80%]">
                        <span className="font-mono text-neutral-400 dark:text-neutral-600 w-4 text-right shrink-0">{i + 1}</span>
                        <span className="font-medium text-neutral-800 dark:text-neutral-200 truncate group-hover:text-pink-600 dark:group-hover:text-pink-400 transition-colors">{venue.name}</span>
                      </div>
                      <span className="text-sm font-bold text-neutral-400 bg-gray-100 dark:bg-white/5 px-2 py-1 rounded-lg min-w-[2.5rem] text-center shrink-0">
                        {venue.count}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Activity Chart (Years) */}
            <div className="bg-white dark:bg-neutral-900/20 border border-gray-200 dark:border-white/5 rounded-3xl p-8 transition-colors">
              <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-8">Activity by Year</h3>
              <div className="flex items-end gap-2 h-48 overflow-x-auto pb-2 scrollbar-hide">
                {stats.years.map((year) => {
                  const max = Math.max(...stats.years.map(y => y.count));
                  const height = Math.max((year.count / max) * 100, 5); // Min height 5%

                  return (
                    <div key={year.year} className="flex flex-col items-center gap-2 group min-w-[3rem]">
                      <div className="w-full flex items-end justify-center h-32 relative">
                        <div
                          className="w-full bg-indigo-500/20 dark:bg-indigo-500/20 rounded-t-lg group-hover:bg-indigo-500/40 transition-colors relative"
                          style={{ height: `${height}%` }}
                        >
                           <span className="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-bold text-indigo-600 dark:text-indigo-400 opacity-0 group-hover:opacity-100 transition-opacity">
                             {year.count}
                           </span>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-bold text-neutral-400 dark:text-neutral-600">{year.year}</span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        )}
      </main>
    </div>
  );
}
