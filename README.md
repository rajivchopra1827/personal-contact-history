# Chronicle of Connections

A personal contact history web application that lets you upload historic contacts, add personal timeline events, and explore both on a single interactive Chronicle visualization.

## Features

- 📤 **CSV Import**: Upload contacts with automatic column mapping
- 📅 **Personal Timeline**: Manage personal events with emojis and notes
- 📊 **Interactive Chronicle**: Visualize contact history and events over time
- 🔍 **Filters & Search**: Filter by date, source, and search contacts
- 📥 **Export**: Export filtered contacts as CSV

## Tech Stack

- **Next.js 16** (App Router) + **TypeScript**
- **Tailwind CSS** for styling
- **Supabase** for data persistence
- **Papa Parse** for CSV parsing
- **Recharts** for data visualization

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Supabase CLI (optional, for local development)

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up the database:
```bash
npm run setup
```

This will show setup instructions. For automated setup with Supabase CLI:
```bash
npm run setup:supabase
```

Or manually:
- Install Supabase CLI: `npm install -g supabase`
- Start Supabase: `npx supabase start`
- Run migrations: `npx supabase db reset`

3. Create environment file (optional):
```bash
cp .env.local.example .env.local
```

4. Start the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
├── app/
│   ├── api/              # API routes
│   ├── upload/           # CSV upload page
│   ├── timeline/         # Personal events page
│   └── chronicle/        # Visualization page
├── components/           # React components
├── lib/                  # Utilities and Supabase client
├── supabase/
│   ├── migrations/       # Database migrations
│   └── seed.sql          # Seed data
└── types/                # TypeScript types
```

## Usage

### Upload Contacts

1. Navigate to `/upload`
2. Select a CSV file
3. Preview the data
4. Map CSV columns to contact fields
5. Import contacts

### Manage Timeline

1. Navigate to `/timeline`
2. Add personal events with emojis, types, and dates
3. Click "Confirm Timeline" to save

### Explore Chronicle

1. Navigate to `/chronicle`
2. View statistics and interactive chart
3. Use filters to explore specific time periods or sources
4. Click events to filter contacts within ±2 weeks
5. Export filtered contacts as CSV

## Database Schema

### `contacts`
- Contact information with flexible field mapping
- Stores original CSV row in `raw` JSONB field

### `personal_events`
- Personal timeline events (personal, geographic, professional)
- Includes emoji and notes

### `imports`
- Tracks CSV import history

## Development

- Run linter: `npm run lint`
- Build for production: `npm run build`
- Start production server: `npm run start`

## License

MIT
