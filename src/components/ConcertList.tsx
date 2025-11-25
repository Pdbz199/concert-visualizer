'use client';

import { useState, useMemo, useEffect } from 'react';
import { Setlist } from '@/lib/setlist';
import { fetchConcerts, syncConcertsAction, getFilteredConcerts } from '@/app/actions';

// --- Types & Helpers ---
interface Show {
  id: string;
  date: string;
  venue: {
    name: string;
    city: string;
    country: string;
  };
  performances: Setlist[];
}

function groupConcerts(concerts: Setlist[]): Show[] {
  const shows: Record<string, Show> = {};

  concerts.forEach((concert) => {
    const key = `${concert.eventDate}-${concert.venue.id}`;
    if (!shows[key]) {
      shows[key] = {
        id: key,
        date: concert.eventDate,
        venue: {
          name: concert.venue.name,
          city: `${concert.venue.city.name}, ${concert.venue.city.stateCode || concert.venue.city.state || ''}`,
          country: concert.venue.city.country.name,
        },
        performances: [],
      };
    }
    shows[key].performances.push(concert);
  });

  return Object.values(shows).sort((a, b) => {
    const [d1, m1, y1] = a.date.split('-');
    const [d2, m2, y2] = b.date.split('-');
    return new Date(Number(y2), Number(m2)-1, Number(d2)).getTime() - new Date(Number(y1), Number(m1)-1, Number(d1)).getTime();
  });
}

function getGradient(str: string) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    hash = str.charCodeAt(i) + ((hash << 5) - hash);
  }
  const hue1 = Math.abs(hash % 360);
  const hue2 = (hue1 + 40) % 360;
  return `linear-gradient(135deg, hsl(${hue1}, 70%, 60%), hsl(${hue2}, 70%, 60%))`;
}

export default function ConcertList({ initialConcerts, source }: { initialConcerts: Setlist[], source: 'local' | 'api' | 'empty' }) {
  const [concerts, setConcerts] = useState<Setlist[]>(initialConcerts);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Filters
  const today = new Date().toISOString().split('T')[0];
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState(today);

  // If source is 'empty', we prompt sync
  const needsSync = source === 'empty' && concerts.length === 0;

  const handleSync = async () => {
    setSyncing(true);
    try {
      await syncConcertsAction();
      // Reload filtering with no dates to get all
      const res = await getFilteredConcerts();
      if (res.concerts) setConcerts(res.concerts);
    } catch (e) {
      alert('Sync failed. Check console.');
    }
    setSyncing(false);
  };

  const applyFilter = async () => {
    setLoading(true);
    const res = await getFilteredConcerts(startDate, endDate);
    setConcerts(res.concerts || []);
    setLoading(false);
  };

  // Debounce filter effect or manual button? Let's do effect for now.
  useEffect(() => {
    if (source === 'local' || !needsSync) {
      const timer = setTimeout(() => {
        applyFilter();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [startDate, endDate]);

  const shows = useMemo(() => groupConcerts(concerts), [concerts]);

  if (needsSync) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-6">
        <div className="w-16 h-16 bg-indigo-500/20 rounded-full flex items-center justify-center text-indigo-400">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
          </svg>
        </div>
        <div className="text-center">
          <h3 className="text-xl font-bold text-neutral-900 dark:text-white mb-2">Local Database Empty</h3>
          <p className="text-neutral-500 dark:text-neutral-400 max-w-md mx-auto">
            To enable powerful filtering and fast loading, we need to sync your setlist.fm history to a local file.
          </p>
        </div>
        <button
          onClick={handleSync}
          disabled={syncing}
          className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold py-3 px-8 rounded-full transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
        >
          {syncing ? (
            <>
              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              Syncing History...
            </>
          ) : (
            'Sync Now'
          )}
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Controls */}
      <div className="sticky top-20 z-40 bg-white/90 dark:bg-[#050505]/90 backdrop-blur-md py-4 -mx-6 px-6 border-b border-gray-200 dark:border-white/5 flex flex-wrap items-center justify-between gap-4 transition-colors duration-300">
        <div className="text-sm text-neutral-600 dark:text-neutral-500">
          Showing <span className="text-neutral-900 dark:text-white font-bold">{shows.length}</span> shows
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-2 bg-gray-100 dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2 focus-within:border-gray-400 dark:focus-within:border-white/30 transition-colors">
            <span className="text-[10px] text-neutral-500 uppercase font-bold tracking-wider">From</span>
            <input
              type="date"
              max={today}
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="bg-transparent text-neutral-900 dark:text-white text-xs font-medium focus:outline-none dark:[&::-webkit-calendar-picker-indicator]:invert w-28"
            />
          </div>

          <div className="flex items-center gap-2 bg-gray-100 dark:bg-[#111] border border-gray-200 dark:border-white/10 rounded-lg px-3 py-2 focus-within:border-gray-400 dark:focus-within:border-white/30 transition-colors">
             <span className="text-[10px] text-neutral-500 uppercase font-bold tracking-wider">To</span>
             <input
              type="date"
              max={today}
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="bg-transparent text-neutral-900 dark:text-white text-xs font-medium focus:outline-none dark:[&::-webkit-calendar-picker-indicator]:invert w-28"
            />
          </div>

          {(startDate || endDate !== today) && (
            <button
              onClick={() => { setStartDate(''); setEndDate(today); }}
              className="text-neutral-500 hover:text-neutral-900 dark:hover:text-white p-2 hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg transition-colors"
              title="Clear filters"
            >
              ✕
            </button>
          )}

          <button
            onClick={handleSync}
            disabled={syncing}
            title="Resync Data"
            className="ml-2 p-2 text-neutral-600 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/5 rounded-lg transition-colors"
          >
             <svg className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
             </svg>
          </button>
        </div>
      </div>

      {/* List */}
      <div className="relative space-y-12">
        <div className="absolute left-[19px] top-4 bottom-4 w-[2px] bg-gray-200 dark:bg-gradient-to-b dark:from-neutral-800 dark:via-neutral-800 dark:to-transparent md:left-[8.5rem] md:block hidden transition-colors" />

        {loading ? (
           <div className="py-20 text-center text-neutral-500 animate-pulse">Updating results...</div>
        ) : shows.length === 0 ? (
          <div className="text-center py-20 text-neutral-500">
            No concerts found in this period.
          </div>
        ) : (
          shows.map((show, index) => (
            <ShowCard key={show.id} show={show} index={index} />
          ))
        )}
      </div>
    </div>
  );
}

function ShowCard({ show, index }: { show: Show; index: number }) {
  const [dayStr, monthStr, yearStr] = show.date.split('-');
  const dateObj = new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr));

  const day = Number(dayStr);
  const month = dateObj.toLocaleDateString('en-US', { month: 'short' }).toUpperCase();
  const year = Number(yearStr);
  const fullDate = dateObj.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  const accentGradient = getGradient(show.performances[0]?.artist.name || show.id);

  return (
    <article className="relative md:grid md:grid-cols-[8rem_1fr] gap-8 group animate-in fade-in slide-in-from-bottom-4 duration-700 fill-mode-backwards" style={{ animationDelay: `${(index % 10) * 50}ms` }}>
      {/* Desktop Date */}
      <div className="hidden md:flex flex-col items-end pt-1 relative">
        <div className="absolute right-[-1.56rem] top-6 w-3 h-3 rounded-full border-2 border-white dark:border-[#050505] z-10 transition-colors" style={{ background: accentGradient }} />
        <span className="text-2xl font-bold text-neutral-900 dark:text-white leading-none tracking-tighter transition-colors">{day}</span>
        <span className="text-xs font-bold text-neutral-400 dark:text-neutral-500 tracking-widest uppercase mt-1 transition-colors">{month}</span>
        <span className="text-[10px] text-neutral-500 dark:text-neutral-600 font-medium mt-1 transition-colors">{year}</span>
      </div>

      {/* Mobile Date Header */}
      <div className="md:hidden flex items-center gap-3 mb-4">
        <div className="w-2 h-8 rounded-full" style={{ background: accentGradient }} />
        <div>
          <div className="text-neutral-900 dark:text-white font-bold">{fullDate}</div>
          <div className="text-xs text-neutral-500">{show.venue.name}</div>
        </div>
      </div>

      {/* Card Content */}
      <div className="relative bg-white dark:bg-neutral-900/40 dark:hover:bg-neutral-900/60 border border-gray-200 dark:border-white/5 rounded-2xl overflow-hidden shadow-sm dark:shadow-none backdrop-blur-sm transition-all duration-300 hover:shadow-md dark:hover:border-white/10 dark:hover:shadow-black/50 group-hover:translate-x-1">
        <div className="h-1 w-full" style={{ background: accentGradient }} />
        <div className="p-6 sm:p-8">
          {/* Venue Header */}
          <div className="hidden md:flex items-center justify-between mb-8 pb-6 border-b border-gray-100 dark:border-white/5">
            <div className="flex items-center gap-2 text-neutral-500 dark:text-neutral-400">
               <svg className="w-4 h-4 opacity-60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
               </svg>
               <span className="text-sm font-medium tracking-wide">{show.venue.name}</span>
            </div>
            <span className="text-xs font-medium text-neutral-600 dark:text-neutral-600 bg-gray-100 dark:bg-white/5 px-3 py-1 rounded-full">
              {show.venue.city}, {show.venue.country}
            </span>
          </div>

          <div className="space-y-10">
            {show.performances.map((perf) => (
              <div key={perf.id} className="relative">
                <div className="flex items-start justify-between mb-4">
                  <h2 className="text-3xl sm:text-4xl font-black text-neutral-900 dark:text-white tracking-tight drop-shadow-sm">
                    {perf.artist.name}
                  </h2>
                  <a
                    href={perf.url}
                    target="_blank"
                    title="View on setlist.fm"
                    className="p-2 rounded-full bg-gray-50 dark:bg-white/5 text-neutral-400 dark:text-neutral-500 hover:text-neutral-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-white/10 transition-colors border border-transparent hover:border-gray-200 dark:hover:border-white/10"
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                    </svg>
                  </a>
                </div>

                {perf.sets.set.length > 0 ? (
                  <div className="space-y-6">
                    {perf.sets.set.map((set, i) => {
                      const label = set.name === 'Encore'
                        ? `Encore ${set.encore || ''}`
                        : set.name || (perf.sets.set.length > 1 ? `Set ${i + 1}` : null);

                      return (
                        <div key={i} className="bg-gray-50 dark:bg-black/20 rounded-xl p-4 border border-gray-100 dark:border-white/5 relative">
                          {label && (
                            <div className="absolute -top-3 left-4 bg-white dark:bg-[#111] px-2 py-0.5 text-[9px] font-bold text-neutral-400 uppercase tracking-widest border border-gray-200 dark:border-white/10 rounded shadow-sm dark:shadow-none">
                              {label}
                            </div>
                          )}
                          <ol className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-2 mt-1">
                            {set.song.map((song, j) => (
                              <li key={j} className="flex items-baseline gap-2 text-sm text-neutral-600 dark:text-neutral-300 group/song hover:text-neutral-900 dark:hover:text-white transition-colors">
                                <span className="text-xs font-mono text-neutral-400 dark:text-neutral-600 w-4 shrink-0 text-right opacity-50 group-hover/song:opacity-100">{j + 1}.</span>
                                <span className="truncate">
                                  <span className={song.cover ? "text-neutral-500 dark:text-neutral-400" : ""}>{song.name}</span>
                                  {song.info && <span className="text-neutral-400 dark:text-neutral-600 text-xs ml-1.5">({song.info})</span>}
                                  {song.cover && <span className="text-[10px] text-neutral-400 dark:text-neutral-600 ml-1.5 border border-gray-200 dark:border-neutral-800 px-1 rounded">Cover</span>}
                                </span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-50 dark:bg-white/5 text-xs text-neutral-500 italic border border-gray-100 dark:border-white/5">
                    <span>Setlist not available</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}
