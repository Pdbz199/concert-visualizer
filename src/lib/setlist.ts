export interface Artist {
  mbid: string;
  name: string;
  sortName: string;
  disambiguation: string;
  url: string;
}

export interface Venue {
  id: string;
  name: string;
  city: {
    id: string;
    name: string;
    state: string;
    stateCode: string;
    coords: {
      lat: number;
      long: number;
    };
    country: {
      code: string;
      name: string;
    };
  };
  url: string;
}

export interface Set {
  name?: string;
  encore?: number;
  song: {
    name: string;
    with?: Artist;
    cover?: Artist;
    info?: string;
    tape?: boolean;
  }[];
}

export interface Setlist {
  id: string;
  versionId: string;
  eventDate: string;
  lastUpdated: string;
  artist: Artist;
  venue: Venue;
  sets: {
    set: Set[];
  };
  url: string;
}

export interface SetlistsResponse {
  type: string;
  itemsPerPage: number;
  page: number;
  total: number;
  setlist: Setlist[];
}

const API_KEY = process.env.SETLISTFM_API_KEY;
const BASE_URL = 'https://api.setlist.fm/rest/1.0';

export async function getAttendedConcerts(username: string, page = 1): Promise<SetlistsResponse> {
  if (!API_KEY) {
    throw new Error('SETLISTFM_API_KEY is not defined');
  }

  const response = await fetch(
    `${BASE_URL}/user/${username}/attended?p=${page}`,
    {
      headers: {
        'x-api-key': API_KEY,
        'Accept': 'application/json',
      },
      next: { revalidate: 3600 }, // Cache for 1 hour
    }
  );

  if (!response.ok) {
    if (response.status === 404) {
      throw new Error(`User '${username}' not found or has no attended concerts.`);
    }
    throw new Error(`Failed to fetch concerts: ${response.statusText}`);
  }

  return response.json();
}
