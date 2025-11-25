# ConcertLog

A modern, self-hostable concert history tracker built with Next.js, Tailwind CSS, and SQLite.

![ConcertLog Screenshot](public/window.svg)

## Features

*   **Timeline View:** A beautiful, scrollable timeline of your concert history.
*   **Stats Dashboard:** Visualize your top artists, venues, and yearly activity.
*   **Local Database:** Syncs data from setlist.fm to a local SQLite database for instant filtering and zero rate-limit issues.
*   **Smart Grouping:** Automatically bundles multiple performances (e.g., festivals or openers) into a single "Show" entry.
*   **Dark/Light Mode:** "Neon" aesthetic for dark mode, clean "Paper" look for light mode.
*   **Dockerized:** Ready to deploy on any server or NAS.

## Getting Started

### Prerequisites

*   [Node.js 20+](https://nodejs.org/) (for local dev)
*   [Docker](https://www.docker.com/) (recommended for deployment)
*   A [setlist.fm](https://www.setlist.fm/) account and API Key.

### Environment Setup

1.  Copy the template environment file:
    ```bash
    cp template.env .env.local
    ```
2.  Fill in your details in `.env.local`:
    ```env
    SETLISTFM_API_KEY="your_api_key_here"
    SETLISTFM_USERNAME="your_username_here"
    ```

### Running Locally

```bash
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

### Running with Docker

```bash
docker compose up --build
```
The app will be available at `http://localhost:3000`. The database will persist in the `./data` directory.

## Usage

1.  **First Run:** On the home page, click the **"Sync Now"** button to fetch your history from setlist.fm. This may take a moment depending on how many concerts you've attended.
2.  **Explore:** Use the date filters to find specific shows.
3.  **Stats:** Click the "Stats" button in the header to see your analytics.

## Tech Stack

*   **Framework:** Next.js 15 (App Router)
*   **Styling:** Tailwind CSS v4
*   **Database:** SQLite (`better-sqlite3`)
*   **API:** setlist.fm API

## License

MIT
