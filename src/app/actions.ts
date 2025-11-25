'use server';

import { getAttendedConcerts, Setlist } from '@/lib/setlist';
import { getConcertsFromLocalDB, syncAllConcerts } from '@/lib/db';

// --- Existing Actions ---

// Fetch with pagination (Legacy/Direct API mode)
export async function fetchConcerts(page: number) {
  const username = process.env.SETLISTFM_USERNAME;
  if (!username) return { setlist: [], total: 0 };

  try {
    const data = await getAttendedConcerts(username, page);
    return { setlist: data.setlist || [], total: data.total, itemsPerPage: data.itemsPerPage };
  } catch (e) {
    console.error(e);
    return { setlist: [], total: 0, error: 'Failed to fetch' };
  }
}

// Sync Action
export async function syncConcertsAction() {
  const username = process.env.SETLISTFM_USERNAME;
  if (!username) throw new Error('Username not configured');

  try {
    const concerts = await syncAllConcerts(username);
    return { success: true, count: concerts.length };
  } catch (e) {
    console.error('Sync failed:', e);
    return { success: false, error: 'Sync failed' };
  }
}

// Filter/Search from Local DB
export async function getFilteredConcerts(startDate?: string, endDate?: string) {
  const filtered = await getConcertsFromLocalDB(startDate, endDate);

  if (filtered.length === 0 && !startDate && !endDate) {
    return { concerts: [], source: 'empty' };
  }

  return { concerts: filtered, source: 'local' };
}

// --- New Stats Action ---

export async function getConcertStats() {
  const concerts = await getConcertsFromLocalDB();

  if (concerts.length === 0) {
    return null;
  }

  // 1. Unique Artists
  const artists = new Set(concerts.map(c => c.artist.name));
  const uniqueArtistsCount = artists.size;

  // 2. Top Artists
  const artistCounts: Record<string, number> = {};
  concerts.forEach(c => {
    const name = c.artist.name;
    artistCounts[name] = (artistCounts[name] || 0) + 1;
  });
  const topArtists = Object.entries(artistCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  // 3. Top Venues
  const venueCounts: Record<string, number> = {};
  concerts.forEach(c => {
    const name = c.venue.name;
    venueCounts[name] = (venueCounts[name] || 0) + 1;
  });
  const topVenues = Object.entries(venueCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([name, count]) => ({ name, count }));

  // 4. Shows per Year
  const yearCounts: Record<string, number> = {};
  concerts.forEach(c => {
    // date is DD-MM-YYYY
    const year = c.eventDate.split('-')[2];
    yearCounts[year] = (yearCounts[year] || 0) + 1;
  });
  const years = Object.entries(yearCounts)
    .sort(([a], [b]) => Number(b) - Number(a)) // Descending year
    .map(([year, count]) => ({ year, count }));

  // 5. Total Shows
  const totalShows = concerts.length;

  return {
    uniqueArtistsCount,
    topArtists,
    topVenues,
    years,
    totalShows
  };
}
