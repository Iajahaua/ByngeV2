# BYNGE — Discover. Explore. Experience.

BYNGE is a luxury movie and television discovery platform featuring a dark silver glassmorphism design language, secure server-side TMDB API integration, a configurable Streaming Providers registry (**Bingr**, **Vidbox**, **Net77**, and custom platforms), personal watchlist persistence, and high-reasoning cinema discovery.

## Features

- **Signature Homepage**: Full-bleed editorial Hero Carousel, *Your Streaming Universe* external provider hub, and curated horizontal rows (*Trending Now*, *Popular Movies*, *Popular TV Shows*, *Top Rated*, *Upcoming Movies*, *Recommended For You*, and *Recently Viewed*).
- **Movies & TV Shows**: Dedicated discovery sections with category tabs, genre filters, sorting, and pagination.
- **Global Glass Search**: Instant debounced search (`Ctrl/Cmd + K`) across titles, directors, cast, and genres with persistent search history.
- **Editorial Details & Playback Stage**: Full-bleed artwork, cast credits, TV seasons, similar recommendations, *Explore Providers* modal, and dedicated trailer playback stage with external navigation fallback.
- **Discover & Deep Curate**: Precision multi-filtering alongside high-thinking curatorial discovery.
- **My List & Settings**: Persistent local watchlist, customizable glass intensity/accents/motion/density, live TMDB server status test, provider registry management, and confirmed local data resets.

## Environment Configuration

Copy `.env.example` to `.env` and configure your server-side environment variables:

```env
TMDB_API_KEY="your_tmdb_v3_key_or_v4_read_access_token"
GEMINI_API_KEY="your_gemini_api_key"
APP_URL="http://localhost:3000"
```

> **Note:** Credentials remain strictly on the Express backend (`server.ts`) and are never exposed in frontend code. If `TMDB_API_KEY` is omitted, BYNGE runs seamlessly in Curated Showcase Mode with verified cinema metadata.

## Installation & Startup

### macOS / Linux

```bash
npm install
npm run dev
```

### Windows (PowerShell)

```powershell
npm install
npm run dev
```

### Windows (Command Prompt)

```cmd
npm install
npm run dev
```

### Production Build & Start

```bash
npm run build
set NODE_ENV=production && npm start   # Windows CMD
$env:NODE_ENV="production"; npm start  # Windows PowerShell
NODE_ENV=production npm start          # macOS / Linux
```

Open `http://localhost:3000` in your browser.

## Attribution

This product uses the TMDB API but is not endorsed or certified by TMDB. TMDB provides metadata and artwork, not streaming rights or video content.
