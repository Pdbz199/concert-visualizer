import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import { getAttendedConcerts, Setlist } from './setlist';

// Ensure data directory exists
const DATA_DIR = path.join(process.cwd(), 'data');
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR);
}

const DB_PATH = path.join(DATA_DIR, 'concerts.db');
const db = new Database(DB_PATH);

// Initialize DB
db.exec(`
  CREATE TABLE IF NOT EXISTS concerts (
    id TEXT PRIMARY KEY,
    eventDate TEXT NOT NULL,
    artistName TEXT,
    venueName TEXT,
    jsonData TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_date ON concerts(eventDate);
`);

export async function saveConcertsToLocalDB(concerts: Setlist[]) {
  const insert = db.prepare(`
    INSERT OR REPLACE INTO concerts (id, eventDate, artistName, venueName, jsonData)
    VALUES (@id, @eventDate, @artistName, @venueName, @jsonData)
  `);

  const insertMany = db.transaction((concerts: Setlist[]) => {
    for (const concert of concerts) {
      // Convert DD-MM-YYYY to YYYY-MM-DD for sorting/filtering
      const [d, m, y] = concert.eventDate.split('-');
      const isoDate = `${y}-${m}-${d}`;

      insert.run({
        id: concert.id,
        eventDate: isoDate,
        artistName: concert.artist.name,
        venueName: concert.venue.name,
        jsonData: JSON.stringify(concert),
      });
    }
  });

  insertMany(concerts);
}

export async function getConcertsFromLocalDB(startDate?: string, endDate?: string): Promise<Setlist[]> {
  let query = 'SELECT jsonData FROM concerts';
  const params: string[] = [];
  const conditions: string[] = [];

  if (startDate) {
    conditions.push('eventDate >= ?');
    params.push(startDate);
  }

  if (endDate) {
    conditions.push('eventDate <= ?');
    params.push(endDate);
  }

  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }

  query += ' ORDER BY eventDate DESC';

  const rows = db.prepare(query).all(...params) as { jsonData: string }[];
  return rows.map(row => JSON.parse(row.jsonData));
}

export async function syncAllConcerts(username: string) {
  let allConcerts: Setlist[] = [];

  // First fetch to get total pages
  const firstPage = await getAttendedConcerts(username, 1);
  allConcerts = [...(firstPage.setlist || [])];
  const total = firstPage.total;
  const itemsPerPage = firstPage.itemsPerPage;
  const totalPages = Math.ceil(total / itemsPerPage);

  // Fetch remaining pages
  for (let p = 2; p <= totalPages; p++) {
    // Rate limit protection
    await new Promise(resolve => setTimeout(resolve, 500));
    try {
      const data = await getAttendedConcerts(username, p);
      if (data.setlist) {
        allConcerts = [...allConcerts, ...data.setlist];
      }
    } catch (e) {
      console.error(`Failed to fetch page ${p}`, e);
    }
  }

  await saveConcertsToLocalDB(allConcerts);
  return allConcerts;
}
